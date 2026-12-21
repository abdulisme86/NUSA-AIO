import { and, desc, eq, sql } from 'drizzle-orm';
import {
  generateWorkplaceAssistantReply,
  GeminiServiceError,
  MR_PALAPA_MODEL,
  type RetrievedDocumentSnippet,
} from '../lib/gemini.ts';
import { retrieveRelevantChunks } from './documents.ts';
import { db } from './index.ts';
import {
  conversations,
  memberships,
  messages,
  organizations,
  subscriptions,
  usageEvents,
  type MessageCitation,
} from './schema.ts';
import { PLAN_LIMITS } from './workspace.ts';

export class QuotaExceededError extends Error {
  limit: number;
  used: number;

  constructor(used: number, limit: number) {
    super(
      `Monthly AI message limit reached (${used}/${limit}). Upgrade your workspace plan to continue.`,
    );
    this.name = 'QuotaExceededError';
    this.used = used;
    this.limit = limit;
  }
}

export function getCurrentBillingMonth(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

async function getActiveOrgContext(userId: number, organizationId: number) {
  const rows = await db
    .select({
      organizationId: organizations.id,
      organizationName: organizations.name,
      industrySector: organizations.industrySector,
      planTier: organizations.planTier,
      role: memberships.role,
      workspacePersona: memberships.workspacePersona,
      monthlyMessageLimit: subscriptions.monthlyMessageLimit,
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

export async function getWorkspaceUsageSummary(userId: number, organizationId: number) {
  try {
    const ctx = await getActiveOrgContext(userId, organizationId);
    if (!ctx) {
      return { forbidden: true as const };
    }

    const billingMonth = getCurrentBillingMonth();
    const [agg] = await db
      .select({
        messagesUsed: sql<number>`cast(count(*) as integer)`,
        tokensUsed: sql<number>`cast(coalesce(sum(${usageEvents.totalTokens}), 0) as integer)`,
      })
      .from(usageEvents)
      .where(
        and(
          eq(usageEvents.organizationId, organizationId),
          eq(usageEvents.billingMonth, billingMonth),
          eq(usageEvents.eventType, 'ai_chat_message'),
        ),
      );

    const planDefaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
    const monthlyMessageLimit = ctx.monthlyMessageLimit ?? planDefaults.monthlyMessageLimit;

    return {
      forbidden: false as const,
      usage: {
        billingMonth,
        messagesUsed: agg?.messagesUsed ?? 0,
        monthlyMessageLimit,
        tokensUsed: agg?.tokensUsed ?? 0,
        planLabel: planDefaults.label,
      },
    };
  } catch (error) {
    console.error('Failed to query workspace usage summary:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listConversationsForOrg(userId: number, organizationId: number) {
  try {
    const ctx = await getActiveOrgContext(userId, organizationId);
    if (!ctx) {
      return { forbidden: true as const, conversations: [] };
    }

    const rows = await db
      .select({
        id: conversations.id,
        title: conversations.title,
        contextModule: conversations.contextModule,
        modelName: conversations.modelName,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
      })
      .from(conversations)
      .where(eq(conversations.organizationId, organizationId))
      .orderBy(desc(conversations.updatedAt), desc(conversations.id))
      .limit(40);

    return { forbidden: false as const, conversations: rows };
  } catch (error) {
    console.error('Failed to list conversations:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createConversationForOrg(params: {
  userId: number;
  organizationId: number;
  title?: string;
  contextModule?: string;
}) {
  try {
    const ctx = await getActiveOrgContext(params.userId, params.organizationId);
    if (!ctx) {
      return { forbidden: true as const };
    }

    const cleanTitle = (params.title || 'New Industrial Session').trim().slice(0, 120);
    const cleanModule = (params.contextModule || 'ask-mr-palapa').trim().slice(0, 60);

    const [created] = await db
      .insert(conversations)
      .values({
        organizationId: params.organizationId,
        userId: params.userId,
        title: cleanTitle,
        contextModule: cleanModule,
        modelName: MR_PALAPA_MODEL,
      })
      .returning();

    return { forbidden: false as const, conversation: created };
  } catch (error) {
    console.error('Failed to create conversation:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getConversationMessages(params: {
  userId: number;
  organizationId: number;
  conversationId: number;
}) {
  try {
    const ctx = await getActiveOrgContext(params.userId, params.organizationId);
    if (!ctx) {
      return { status: 'forbidden' as const };
    }

    const [conv] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, params.conversationId),
          eq(conversations.organizationId, params.organizationId),
        ),
      )
      .limit(1);

    if (!conv) {
      return { status: 'not_found' as const };
    }

    const msgRows = await db
      .select({
        id: messages.id,
        role: messages.role,
        content: messages.content,
        citations: messages.citationsJson,
        totalTokens: messages.totalTokens,
        modelName: messages.modelName,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(
        and(
          eq(messages.conversationId, conv.id),
          eq(messages.organizationId, params.organizationId),
        ),
      )
      .orderBy(messages.id);

    return { status: 'ok' as const, conversation: conv, messages: msgRows };
  } catch (error) {
    console.error('Failed to load conversation messages:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteConversationForOrg(params: {
  userId: number;
  organizationId: number;
  conversationId: number;
}) {
  try {
    const ctx = await getActiveOrgContext(params.userId, params.organizationId);
    if (!ctx) {
      return { status: 'forbidden' as const };
    }

    const [conv] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, params.conversationId),
          eq(conversations.organizationId, params.organizationId),
        ),
      )
      .limit(1);

    if (!conv) {
      return { status: 'not_found' as const };
    }

    const canDelete =
      conv.userId === params.userId || ctx.role === 'owner' || ctx.role === 'admin';
    if (!canDelete) {
      return { status: 'forbidden' as const };
    }

    await db.delete(conversations).where(eq(conversations.id, conv.id));
    return { status: 'deleted' as const };
  } catch (error) {
    console.error('Failed to delete conversation:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

function summarizeConversationTitle(prompt: string): string {
  const singleLine = prompt.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= 64) return singleLine;
  return `${singleLine.slice(0, 61).trimEnd()}...`;
}

export async function sendWorkplaceChatMessage(params: {
  userId: number;
  organizationId: number;
  conversationId: number;
  prompt: string;
}) {
  const ctx = await getActiveOrgContext(params.userId, params.organizationId);
  if (!ctx) {
    return { status: 'forbidden' as const };
  }

  let conv: typeof conversations.$inferSelect | undefined;
  let recentHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  const billingMonth = getCurrentBillingMonth();
  const planDefaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
  const monthlyMessageLimit = ctx.monthlyMessageLimit ?? planDefaults.monthlyMessageLimit;
  let messagesUsed = 0;

  try {
    const [found] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, params.conversationId),
          eq(conversations.organizationId, params.organizationId),
        ),
      )
      .limit(1);

    if (!found) {
      return { status: 'not_found' as const };
    }
    conv = found;

    const [agg] = await db
      .select({
        messagesUsed: sql<number>`cast(count(*) as integer)`,
      })
      .from(usageEvents)
      .where(
        and(
          eq(usageEvents.organizationId, params.organizationId),
          eq(usageEvents.billingMonth, billingMonth),
          eq(usageEvents.eventType, 'ai_chat_message'),
        ),
      );
    messagesUsed = agg?.messagesUsed ?? 0;

    if (messagesUsed >= monthlyMessageLimit) {
      throw new QuotaExceededError(messagesUsed, monthlyMessageLimit);
    }

    const priorRows = await db
      .select({
        role: messages.role,
        content: messages.content,
      })
      .from(messages)
      .where(eq(messages.conversationId, conv.id))
      .orderBy(desc(messages.id))
      .limit(16);

    recentHistory = priorRows.reverse();
  } catch (error) {
    if (error instanceof QuotaExceededError) {
      throw error;
    }
    console.error('Failed to prepare chat context:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }

  let retrievedDocs: RetrievedDocumentSnippet[] = [];
  try {
    const rag = await retrieveRelevantChunks({
      userId: params.userId,
      organizationId: params.organizationId,
      query: params.prompt,
      visibility: 'all',
      limit: 5,
      minSimilarity: 0.3,
    });
    retrievedDocs = rag.matches;
  } catch (ragErr) {
    console.warn('RAG retrieval skipped due to error:', ragErr);
  }

  // Call Gemini AI outside the DB transaction so long network calls never hold DB locks
  const aiReply = await generateWorkplaceAssistantReply({
    history: recentHistory,
    prompt: params.prompt,
    context: {
      organizationName: ctx.organizationName,
      industrySector: ctx.industrySector,
      workspacePersona: ctx.workspacePersona,
      planLabel: planDefaults.label,
      contextModule: conv.contextModule,
    },
    retrievedDocs,
  });

  try {
    const isDefaultTitle =
      conv.title === 'New Industrial Session' || conv.title === 'Ask Mr. Palapa Session';
    const nextTitle =
      recentHistory.length === 0 && isDefaultTitle
        ? summarizeConversationTitle(params.prompt)
        : conv.title;

    const saved = await db.transaction(async (tx) => {
      const userCitations: MessageCitation[] = [
        {
          label: ctx.workspacePersona,
          source: ctx.organizationName,
          type: 'workspace',
        },
      ];

      const [userMsg] = await tx
        .insert(messages)
        .values({
          conversationId: conv!.id,
          organizationId: params.organizationId,
          userId: params.userId,
          role: 'user',
          content: params.prompt,
          citationsJson: userCitations,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
        })
        .returning();

      const [assistantMsg] = await tx
        .insert(messages)
        .values({
          conversationId: conv!.id,
          organizationId: params.organizationId,
          userId: null,
          role: 'assistant',
          content: aiReply.text,
          citationsJson: aiReply.citations,
          inputTokens: aiReply.inputTokens,
          outputTokens: aiReply.outputTokens,
          totalTokens: aiReply.totalTokens,
          modelName: aiReply.modelName,
        })
        .returning();

      await tx.insert(usageEvents).values({
        organizationId: params.organizationId,
        userId: params.userId,
        eventType: 'ai_chat_message',
        modelName: aiReply.modelName,
        inputTokens: aiReply.inputTokens,
        outputTokens: aiReply.outputTokens,
        totalTokens: aiReply.totalTokens,
        billingMonth,
      });

      const [updatedConv] = await tx
        .update(conversations)
        .set({
          title: nextTitle,
          updatedAt: new Date(),
        })
        .where(eq(conversations.id, conv!.id))
        .returning();

      return { userMsg, assistantMsg, updatedConv };
    });

    const refreshedUsage = await getWorkspaceUsageSummary(params.userId, params.organizationId);

    return {
      status: 'ok' as const,
      conversation: saved.updatedConv,
      userMessage: {
        id: saved.userMsg.id,
        role: saved.userMsg.role,
        content: saved.userMsg.content,
        citations: saved.userMsg.citationsJson ?? [],
        totalTokens: saved.userMsg.totalTokens,
        modelName: saved.userMsg.modelName,
        createdAt: saved.userMsg.createdAt,
      },
      assistantMessage: {
        id: saved.assistantMsg.id,
        role: saved.assistantMsg.role,
        content: saved.assistantMsg.content,
        citations: saved.assistantMsg.citationsJson ?? [],
        totalTokens: saved.assistantMsg.totalTokens,
        modelName: saved.assistantMsg.modelName,
        createdAt: saved.assistantMsg.createdAt,
      },
      usage: refreshedUsage.forbidden ? null : refreshedUsage.usage,
    };
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      throw error;
    }
    console.error('Failed to persist chat messages:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
