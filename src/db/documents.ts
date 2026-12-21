import { and, cosineDistance, desc, eq, or, sql } from 'drizzle-orm';
import {
  buildDocumentSummary,
  chunkDocumentText,
  DocumentExtractionError,
  extractTextFromFileBuffer,
  normalizeExtractedText,
  validateUploadedFile,
} from '../lib/documents.ts';
import {
  EMBEDDING_MODEL,
  generateTextEmbeddings,
  type RetrievedDocumentSnippet,
} from '../lib/gemini.ts';
import { getCurrentBillingMonth } from './chat.ts';
import { db } from './index.ts';
import {
  auditLogs,
  documentChunks,
  documents,
  memberships,
  organizations,
  subscriptions,
  usageEvents,
  users,
  type DocumentVisibility,
} from './schema.ts';
import { PLAN_LIMITS } from './workspace.ts';

export class DocumentQuotaExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocumentQuotaExceededError';
  }
}

async function getActiveDocumentOrgContext(userId: number, organizationId: number) {
  const rows = await db
    .select({
      organizationId: organizations.id,
      planTier: organizations.planTier,
      role: memberships.role,
      documentLimit: subscriptions.documentLimit,
      storageMbLimit: subscriptions.storageMbLimit,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .leftJoin(subscriptions, eq(organizations.id, subscriptions.organizationId))
    .where(
      and(
        eq(memberships.organizationId, organizationId),
        eq(memberships.userId, userId),
        eq(memberships.status, 'active'),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function getDocumentQuotaSummary(userId: number, organizationId: number) {
  try {
    const ctx = await getActiveDocumentOrgContext(userId, organizationId);
    if (!ctx) return { forbidden: true as const };

    const [agg] = await db
      .select({
        documentsUsed: sql<number>`cast(count(*) as integer)`,
        storageBytesUsed: sql<number>`cast(coalesce(sum(${documents.sizeBytes}), 0) as integer)`,
      })
      .from(documents)
      .where(eq(documents.organizationId, organizationId));

    const defaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
    return {
      forbidden: false as const,
      quota: {
        documentsUsed: agg?.documentsUsed ?? 0,
        documentLimit: ctx.documentLimit ?? defaults.documentLimit,
        storageBytesUsed: agg?.storageBytesUsed ?? 0,
        storageMbLimit: ctx.storageMbLimit ?? defaults.storageMbLimit,
      },
    };
  } catch (error) {
    console.error('Failed to query document quota:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

function buildVisibilityCondition(userId: number, visibility?: 'all' | DocumentVisibility) {
  if (visibility === 'organization') {
    return eq(documents.visibility, 'organization');
  }
  if (visibility === 'private') {
    return and(eq(documents.visibility, 'private'), eq(documents.uploadedByUserId, userId));
  }
  return or(
    eq(documents.visibility, 'organization'),
    and(eq(documents.visibility, 'private'), eq(documents.uploadedByUserId, userId)),
  );
}

export async function listAccessibleDocuments(params: {
  userId: number;
  organizationId: number;
  visibility?: 'all' | DocumentVisibility;
  search?: string;
}) {
  try {
    const ctx = await getActiveDocumentOrgContext(params.userId, params.organizationId);
    if (!ctx) return { forbidden: true as const };

    const visFilter = buildVisibilityCondition(params.userId, params.visibility);
    const searchTerm = params.search?.trim();

    const rows = await db
      .select({
        id: documents.id,
        title: documents.title,
        fileName: documents.fileName,
        mimeType: documents.mimeType,
        sizeBytes: documents.sizeBytes,
        discipline: documents.discipline,
        visibility: documents.visibility,
        sourceType: documents.sourceType,
        summary: documents.summary,
        chunkCount: documents.chunkCount,
        status: documents.status,
        uploadedByUserId: documents.uploadedByUserId,
        uploadedByName: users.displayName,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .leftJoin(users, eq(documents.uploadedByUserId, users.id))
      .where(
        and(
          eq(documents.organizationId, params.organizationId),
          visFilter,
          ...(searchTerm
            ? [
                or(
                  sql`${documents.title} ILIKE ${'%' + searchTerm + '%'}`,
                  sql`${documents.discipline} ILIKE ${'%' + searchTerm + '%'}`,
                  sql`${documents.summary} ILIKE ${'%' + searchTerm + '%'}`,
                ),
              ]
            : []),
        ),
      )
      .orderBy(desc(documents.createdAt), desc(documents.id))
      .limit(100);

    const quotaRes = await getDocumentQuotaSummary(params.userId, params.organizationId);
    return {
      forbidden: false as const,
      documents: rows,
      quota: quotaRes.forbidden ? null : quotaRes.quota,
    };
  } catch (error) {
    console.error('Failed to list documents:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

async function assertDocumentQuotaAvailable(
  userId: number,
  organizationId: number,
  newSizeBytes: number,
) {
  const quotaRes = await getDocumentQuotaSummary(userId, organizationId);
  if (quotaRes.forbidden) {
    return { forbidden: true as const };
  }

  const { documentsUsed, documentLimit, storageBytesUsed, storageMbLimit } = quotaRes.quota;
  if (documentsUsed >= documentLimit) {
    throw new DocumentQuotaExceededError(
      `Document limit reached (${documentsUsed}/${documentLimit}). Remove old documents or upgrade your plan.`,
    );
  }
  const maxBytes = storageMbLimit * 1024 * 1024;
  if (storageBytesUsed + newSizeBytes > maxBytes) {
    throw new DocumentQuotaExceededError(
      `Workspace storage limit (${storageMbLimit} MB) would be exceeded by this upload.`,
    );
  }

  return { forbidden: false as const };
}

export async function ingestDocumentFromUpload(params: {
  userId: number;
  organizationId: number;
  file: {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
  };
  title?: string;
  discipline: string;
  visibility: DocumentVisibility;
  ipAddress?: string | null;
}) {
  const { safeName, ext, mime } = validateUploadedFile(params.file);
  const quotaCheck = await assertDocumentQuotaAvailable(
    params.userId,
    params.organizationId,
    params.file.size,
  );
  if (quotaCheck.forbidden) {
    return { forbidden: true as const };
  }

  const extractedText = await extractTextFromFileBuffer(params.file.buffer, ext);
  const chunks = chunkDocumentText(extractedText);
  if (chunks.length === 0) {
    throw new DocumentExtractionError('Could not split document into searchable chunks.', 422);
  }

  const embeddings = await generateTextEmbeddings(chunks, 'RETRIEVAL_DOCUMENT');
  const cleanTitle = (params.title?.trim() || safeName.replace(/\.[^.]+$/, '')).slice(0, 140);
  const summary = buildDocumentSummary(extractedText);
  const billingMonth = getCurrentBillingMonth();

  try {
    const createdDoc = await db.transaction(async (tx) => {
      const [docRow] = await tx
        .insert(documents)
        .values({
          organizationId: params.organizationId,
          uploadedByUserId: params.userId,
          title: cleanTitle,
          fileName: safeName,
          mimeType: mime,
          sizeBytes: params.file.size,
          discipline: params.discipline.trim().slice(0, 80),
          visibility: params.visibility,
          sourceType: 'upload',
          summary,
          chunkCount: chunks.length,
          status: 'ready',
        })
        .returning();

      await tx.insert(documentChunks).values(
        chunks.map((content, idx) => ({
          documentId: docRow.id,
          organizationId: params.organizationId,
          uploadedByUserId: params.userId,
          visibility: params.visibility,
          chunkIndex: idx,
          content,
          tokenEstimate: Math.ceil(content.length / 4),
          embedding: embeddings[idx],
        })),
      );

      await tx.insert(usageEvents).values({
        organizationId: params.organizationId,
        userId: params.userId,
        eventType: 'document_indexed',
        modelName: EMBEDDING_MODEL,
        inputTokens: chunks.reduce((sum, c) => sum + Math.ceil(c.length / 4), 0),
        outputTokens: 0,
        totalTokens: chunks.reduce((sum, c) => sum + Math.ceil(c.length / 4), 0),
        billingMonth,
      });

      await tx.insert(auditLogs).values({
        organizationId: params.organizationId,
        actorUserId: params.userId,
        action: 'document.uploaded',
        targetType: 'document',
        targetId: String(docRow.id),
        metadataJson: {
          title: cleanTitle,
          visibility: params.visibility,
          chunkCount: chunks.length,
          sizeBytes: params.file.size,
        },
        ipAddress: params.ipAddress ?? null,
      });

      return docRow;
    });

    const quotaRes = await getDocumentQuotaSummary(params.userId, params.organizationId);
    return {
      forbidden: false as const,
      document: createdDoc,
      quota: quotaRes.forbidden ? null : quotaRes.quota,
    };
  } catch (error) {
    console.error('Failed to store document and embeddings:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function ingestKnowledgeNote(params: {
  userId: number;
  organizationId: number;
  title: string;
  discipline: string;
  visibility: DocumentVisibility;
  content: string;
  ipAddress?: string | null;
}) {
  const cleanContent = normalizeExtractedText(params.content);
  if (cleanContent.length < 15) {
    throw new DocumentExtractionError(
      'Knowledge entry content must be at least 15 characters.',
      400,
    );
  }
  const sizeBytes = Buffer.byteLength(cleanContent, 'utf8');
  const quotaCheck = await assertDocumentQuotaAvailable(
    params.userId,
    params.organizationId,
    sizeBytes,
  );
  if (quotaCheck.forbidden) {
    return { forbidden: true as const };
  }

  const chunks = chunkDocumentText(cleanContent);
  const embeddings = await generateTextEmbeddings(chunks, 'RETRIEVAL_DOCUMENT');
  const cleanTitle = params.title.trim().slice(0, 140);
  const summary = buildDocumentSummary(cleanContent);
  const billingMonth = getCurrentBillingMonth();

  try {
    const createdDoc = await db.transaction(async (tx) => {
      const [docRow] = await tx
        .insert(documents)
        .values({
          organizationId: params.organizationId,
          uploadedByUserId: params.userId,
          title: cleanTitle,
          fileName: `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50) || 'note'}.md`,
          mimeType: 'text/markdown',
          sizeBytes,
          discipline: params.discipline.trim().slice(0, 80),
          visibility: params.visibility,
          sourceType: 'knowledge_note',
          summary,
          chunkCount: chunks.length,
          status: 'ready',
        })
        .returning();

      await tx.insert(documentChunks).values(
        chunks.map((content, idx) => ({
          documentId: docRow.id,
          organizationId: params.organizationId,
          uploadedByUserId: params.userId,
          visibility: params.visibility,
          chunkIndex: idx,
          content,
          tokenEstimate: Math.ceil(content.length / 4),
          embedding: embeddings[idx],
        })),
      );

      await tx.insert(usageEvents).values({
        organizationId: params.organizationId,
        userId: params.userId,
        eventType: 'document_indexed',
        modelName: EMBEDDING_MODEL,
        inputTokens: chunks.reduce((sum, c) => sum + Math.ceil(c.length / 4), 0),
        outputTokens: 0,
        totalTokens: chunks.reduce((sum, c) => sum + Math.ceil(c.length / 4), 0),
        billingMonth,
      });

      await tx.insert(auditLogs).values({
        organizationId: params.organizationId,
        actorUserId: params.userId,
        action: 'knowledge.created',
        targetType: 'document',
        targetId: String(docRow.id),
        metadataJson: { title: cleanTitle, visibility: params.visibility },
        ipAddress: params.ipAddress ?? null,
      });

      return docRow;
    });

    const quotaRes = await getDocumentQuotaSummary(params.userId, params.organizationId);
    return {
      forbidden: false as const,
      document: createdDoc,
      quota: quotaRes.forbidden ? null : quotaRes.quota,
    };
  } catch (error) {
    console.error('Failed to store knowledge note:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function retrieveRelevantChunks(params: {
  userId: number;
  organizationId: number;
  query: string;
  visibility?: 'all' | DocumentVisibility;
  limit?: number;
  minSimilarity?: number;
}): Promise<{ forbidden: boolean; matches: RetrievedDocumentSnippet[] }> {
  const ctx = await getActiveDocumentOrgContext(params.userId, params.organizationId);
  if (!ctx) return { forbidden: true, matches: [] };

  // Quick exit if workspace has zero indexed documents so chat skips embedding overhead cleanly
  const visFilter = buildVisibilityCondition(params.userId, params.visibility);
  const existing = await db
    .select({ id: documents.id })
    .from(documents)
    .where(
      and(
        eq(documents.organizationId, params.organizationId),
        eq(documents.status, 'ready'),
        visFilter,
      ),
    )
    .limit(1);

  if (existing.length === 0) {
    return { forbidden: false, matches: [] };
  }

  const [queryVector] = await generateTextEmbeddings([params.query], 'RETRIEVAL_QUERY');

  try {
    const distanceExpr = cosineDistance(documentChunks.embedding, queryVector);
    const rows = await db
      .select({
        documentId: documents.id,
        title: documents.title,
        discipline: documents.discipline,
        visibility: documents.visibility,
        chunkIndex: documentChunks.chunkIndex,
        content: documentChunks.content,
        distance: distanceExpr,
      })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(
        and(
          eq(documentChunks.organizationId, params.organizationId),
          eq(documents.status, 'ready'),
          visFilter,
        ),
      )
      .orderBy(distanceExpr)
      .limit(params.limit ?? 5);

    const minSim = params.minSimilarity ?? 0.3;
    const matches: RetrievedDocumentSnippet[] = rows
      .map((r) => ({
        documentId: r.documentId,
        title: r.title,
        discipline: r.discipline,
        visibility: r.visibility,
        chunkIndex: r.chunkIndex,
        content: r.content,
        similarity: Number((1 - Number(r.distance)).toFixed(4)),
      }))
      .filter((m) => m.similarity >= minSim);

    return { forbidden: false, matches };
  } catch (error) {
    console.error('Vector similarity search failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteDocumentForOrg(params: {
  userId: number;
  organizationId: number;
  documentId: number;
  ipAddress?: string | null;
}) {
  try {
    const ctx = await getActiveDocumentOrgContext(params.userId, params.organizationId);
    if (!ctx) return { status: 'forbidden' as const };

    const [docRow] = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.id, params.documentId),
          eq(documents.organizationId, params.organizationId),
        ),
      )
      .limit(1);

    if (!docRow) return { status: 'not_found' as const };

    const canDelete =
      docRow.uploadedByUserId === params.userId ||
      ctx.role === 'owner' ||
      ctx.role === 'admin';
    if (!canDelete) {
      return { status: 'forbidden' as const };
    }

    await db.transaction(async (tx) => {
      await tx.delete(documents).where(eq(documents.id, docRow.id));
      await tx.insert(auditLogs).values({
        organizationId: params.organizationId,
        actorUserId: params.userId,
        action: 'document.deleted',
        targetType: 'document',
        targetId: String(docRow.id),
        metadataJson: { title: docRow.title },
        ipAddress: params.ipAddress ?? null,
      });
    });

    const quotaRes = await getDocumentQuotaSummary(params.userId, params.organizationId);
    return {
      status: 'deleted' as const,
      quota: quotaRes.forbidden ? null : quotaRes.quota,
    };
  } catch (error) {
    console.error('Failed to delete document:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
