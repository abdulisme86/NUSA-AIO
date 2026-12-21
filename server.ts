import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import {
  acceptWorkspaceInvite,
  createWorkspaceInvite,
  InviteValidationError,
  listWorkspaceTeam,
  removeWorkspaceMember,
  revokeWorkspaceInvite,
  SeatLimitExceededError,
  updateMemberRole,
} from './src/db/admin.ts';
import {
  assignPlanTierAsPlatformAdmin,
  BillingConfigurationError,
  BillingGatewayError,
  createStripeCheckoutForWorkspace,
  getWorkspaceBillingOverview,
  handleStripeWebhookEvent,
  PlanConstraintError,
} from './src/db/billing.ts';
import {
  createConversationForOrg,
  deleteConversationForOrg,
  getConversationMessages,
  getWorkspaceUsageSummary,
  listConversationsForOrg,
  QuotaExceededError,
  sendWorkplaceChatMessage,
} from './src/db/chat.ts';
import {
  deleteDocumentForOrg,
  DocumentQuotaExceededError,
  ingestDocumentFromUpload,
  ingestKnowledgeNote,
  listAccessibleDocuments,
  retrieveRelevantChunks,
} from './src/db/documents.ts';
import {
  createAssetForOrg,
  createProjectForOrg,
  createReportForOrg,
  createResearchStudyForOrg,
  createTaskForOrg,
  deleteAssetForOrg,
  deleteEngineeringCalc,
  deleteProjectForOrg,
  deleteReportForOrg,
  deleteResearchStudyForOrg,
  deleteTaskForOrg,
  getWorkspaceOverviewData,
  listAssetsForOrg,
  listContactInquiriesForAdmin,
  listEngineeringCalcs,
  listProjectsForOrg,
  listReportsForOrg,
  listResearchStudiesForOrg,
  saveEngineeringCalc,
  submitPublicContactInquiry,
  updateAssetForOrg,
  updateProjectForOrg,
  updateResearchStudyForOrg,
  updateTaskForOrg,
} from './src/db/operations.ts';
import {
  createWorkspaceForUser,
  listRecentAuditLogsForOrg,
  syncAuthenticatedUser,
  updateWorkspacePreferences,
} from './src/db/workspace.ts';
import { DocumentExtractionError, MAX_DOCUMENT_BYTES } from './src/lib/documents.ts';
import { GeminiServiceError, generatePublicConciergeReply } from './src/lib/gemini.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, 'Workspace name must be at least 2 characters').max(80),
  accountType: z.enum(['personal', 'enterprise']),
  industrySector: z.string().trim().min(2).max(80).default('Process & Manufacturing'),
  workspacePersona: z.string().trim().min(2).max(80).default('Reliability Engineer'),
});

const updatePreferencesSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  jobTitle: z.string().trim().min(2).max(80).optional(),
  workspaceName: z.string().trim().min(2).max(80).optional(),
  industrySector: z.string().trim().min(2).max(80).optional(),
  workspacePersona: z.string().trim().min(2).max(80).optional(),
});

const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  contextModule: z.string().trim().min(1).max(60).optional(),
});

const sendMessageSchema = z.object({
  prompt: z.string().trim().min(1, 'Please enter a message.').max(4000),
});

const createKnowledgeNoteSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(140),
  discipline: z.string().trim().min(2).max(80).default('Reliability Engineering'),
  visibility: z.enum(['private', 'organization']).default('organization'),
  content: z.string().trim().min(15, 'Content must be at least 15 characters.').max(40000),
});

const uploadMetadataSchema = z.object({
  title: z.string().trim().max(140).optional(),
  discipline: z.string().trim().min(2).max(80).default('Reliability Engineering'),
  visibility: z.enum(['private', 'organization']).default('private'),
});

const documentSearchSchema = z.object({
  query: z.string().trim().min(2, 'Search query must be at least 2 characters.').max(500),
  visibility: z.enum(['all', 'private', 'organization']).default('all'),
});

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_DOCUMENT_BYTES,
    files: 1,
  },
});

const publicAskSchema = z.object({
  prompt: z.string().trim().min(1, 'Please enter a question.').max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .max(8)
    .optional(),
});

const planTierSchema = z.enum([
  'personal_free',
  'personal_pro',
  'enterprise_medium',
  'enterprise_large',
]);

const checkoutPlanSchema = z.object({
  planTier: planTierSchema,
});

const adminAssignPlanSchema = z.object({
  planTier: planTierSchema,
});

const createInviteSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address.').max(160),
  role: z.enum(['admin', 'engineer', 'operator', 'viewer']).default('engineer'),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(['admin', 'engineer', 'operator', 'viewer']),
});

const acceptInviteSchema = z.object({
  token: z.string().trim().min(16, 'Invalid invitation token.').max(128),
});

const contactInquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  organization: z.string().trim().min(2, 'Please enter your organization or facility.').max(140),
  email: z.string().trim().email('Please enter a valid work email address.').max(160),
  inquiryType: z.string().trim().min(2).max(60),
  subject: z.string().trim().min(3, 'Please provide a brief inquiry subject.').max(180),
  message: z
    .string()
    .trim()
    .min(15, 'Please include at least 15 characters describing your needs.')
    .max(5000),
});

const createAssetSchema = z.object({
  tag: z.string().trim().min(2).max(32),
  name: z.string().trim().min(2).max(120),
  unit: z.string().trim().min(2).max(100),
  criticality: z.enum(['High', 'Medium', 'Standard']).default('Medium'),
  condition: z.enum(['Nominal', 'Watch', 'Review Required']).default('Nominal'),
  tempC: z.number().min(-100).max(1500),
  vibrationMmS: z.number().min(0).max(100),
  lastInspectionNote: z.string().trim().max(300).default('Initial registration'),
});

const updateAssetSchema = z.object({
  condition: z.enum(['Nominal', 'Watch', 'Review Required']).optional(),
  tempC: z.number().min(-100).max(1500).optional(),
  vibrationMmS: z.number().min(0).max(100).optional(),
  lastInspectionNote: z.string().trim().min(2).max(300).optional(),
  markInspected: z.boolean().optional(),
});

const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(140),
  stage: z
    .enum(['UNDERSTAND', 'CONNECT', 'ANALYZE', 'DECIDE', 'EXECUTE', 'LEARN'])
    .default('UNDERSTAND'),
  lead: z.string().trim().min(2).max(80).default('Reliability Engineering'),
  dueLabel: z.string().trim().min(2).max(60).default('Active Sprint'),
  notes: z.string().trim().max(1000).optional(),
});

const updateProjectSchema = z.object({
  stage: z.enum(['UNDERSTAND', 'CONNECT', 'ANALYZE', 'DECIDE', 'EXECUTE', 'LEARN']).optional(),
  progress: z.number().min(0).max(100).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(200),
  priority: z.enum(['High', 'Medium', 'Normal']).default('Normal'),
  assetTag: z.string().trim().max(32).optional(),
});

const updateTaskSchema = z.object({
  done: z.boolean(),
});

const saveEngineeringCalcSchema = z.object({
  title: z.string().trim().min(2).max(140),
  equipmentTag: z.string().trim().min(2).max(32).default('P-101A'),
  flowM3H: z.number().min(0.1).max(50000),
  headM: z.number().min(0.1).max(5000),
  efficiencyPct: z.number().min(5).max(99),
  fluidDensityKgM3: z.number().min(100).max(5000).default(1000),
  notes: z.string().trim().max(1000).optional(),
});

const createReportSchema = z.object({
  templateType: z.enum(['shift', 'reliability', 'audit', 'custom']).default('shift'),
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().min(10).max(20000),
});

const createResearchSchema = z.object({
  title: z.string().trim().min(3).max(160),
  discipline: z.string().trim().min(2).max(80).default('Reliability Engineering'),
  hypothesis: z.string().trim().min(10).max(2000),
  status: z.enum(['Draft', 'Active', 'Validated', 'Archived']).default('Active'),
  findings: z.string().trim().max(4000).optional(),
});

const updateResearchSchema = z.object({
  status: z.enum(['Draft', 'Active', 'Validated', 'Archived']).optional(),
  findings: z.string().trim().max(4000).optional(),
});

function resolveAppOrigin(req: Request): string {
  const configured = process.env['APP_URL']?.trim();
  if (configured && configured.startsWith('http')) {
    return configured.replace(/\/+$/, '');
  }
  const host = req.get('host');
  if (host) {
    return `${req.protocol}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

const publicRateWindowMs = 10 * 60 * 1000;
const publicRateMax = 25;
const publicIpHits = new Map<string, number[]>();

function isPublicRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (publicIpHits.get(ip) ?? []).filter((ts) => now - ts < publicRateWindowMs);
  if (hits.length >= publicRateMax) {
    publicIpHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  publicIpHits.set(ip, hits);
  return false;
}

async function loadSyncedIdentity(req: AuthRequest) {
  const decoded = req.user!;
  return syncAuthenticatedUser({
    uid: decoded.uid,
    email: decoded.email ?? `${decoded.uid}@users.local`,
    emailVerified: Boolean(decoded.email_verified),
    displayName: typeof decoded.name === 'string' ? decoded.name : null,
    photoUrl: typeof decoded.picture === 'string' ? decoded.picture : null,
    ipAddress: req.ip ?? null,
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Register Stripe webhook BEFORE express.json() so raw payload bytes stay intact for HMAC verification
  app.post(
    '/api/billing/webhook',
    express.raw({ type: 'application/json', limit: '1mb' }),
    async (req: Request, res: Response) => {
      try {
        const rawBody = Buffer.isBuffer(req.body)
          ? req.body
          : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}));
        const signature = req.get('stripe-signature');
        const result = await handleStripeWebhookEvent(rawBody, signature);
        if (!result.verified) {
          res.status(400).json({ error: 'Invalid webhook signature.' });
          return;
        }
        res.json({ received: true });
      } catch (error) {
        if (error instanceof BillingConfigurationError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/billing/webhook failed:', error);
        res.status(400).json({ error: 'Webhook processing failed.' });
      }
    },
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'palapa-workplace-api' });
  });

  app.get('/api/me', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const data = await loadSyncedIdentity(req);
      res.json({
        user: {
          id: data.user.id,
          uid: data.user.uid,
          email: data.user.email,
          displayName: data.user.displayName,
          photoUrl: data.user.photoUrl,
          jobTitle: data.user.jobTitle,
          isPlatformAdmin: data.user.isPlatformAdmin,
        },
        workspaces: data.workspaces,
      });
    } catch (error) {
      console.error('GET /api/me failed:', error);
      res.status(500).json({ error: 'Failed to load authenticated workspace profile.' });
    }
  });

  app.post('/api/workspaces', requireAuth, async (req: AuthRequest, res: Response) => {
    const parsed = createWorkspaceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid workspace payload.',
      });
      return;
    }

    try {
      const { user } = await loadSyncedIdentity(req);
      const created = await createWorkspaceForUser({
        userId: user.id,
        name: parsed.data.name,
        accountType: parsed.data.accountType,
        industrySector: parsed.data.industrySector,
        workspacePersona: parsed.data.workspacePersona,
        ipAddress: req.ip ?? null,
      });
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/workspaces failed:', error);
      res.status(500).json({ error: 'Failed to create workspace.' });
    }
  });

  app.patch(
    '/api/workspaces/:orgId/preferences',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = updatePreferencesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid workspace preferences payload.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateWorkspacePreferences({
          userId: user.id,
          organizationId: orgId,
          ...parsed.data,
          ipAddress: req.ip ?? null,
        });

        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }

        res.json({
          user: {
            id: result.user.id,
            uid: result.user.uid,
            email: result.user.email,
            displayName: result.user.displayName,
            photoUrl: result.user.photoUrl,
            jobTitle: result.user.jobTitle,
            isPlatformAdmin: result.user.isPlatformAdmin,
          },
          workspaces: result.workspaces,
        });
      } catch (error) {
        console.error('PATCH /api/workspaces/:orgId/preferences failed:', error);
        res.status(500).json({ error: 'Failed to update workspace settings.' });
      }
    },
  );

  app.get(
    '/api/workspaces/:orgId/audit-logs',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await listRecentAuditLogsForOrg(user.id, orgId);
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ logs: result.logs });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/audit-logs failed:', error);
        res.status(500).json({ error: 'Failed to retrieve workspace audit logs.' });
      }
    },
  );

  // Public Website Mr. Palapa Concierge (ephemeral, rate-limited, server-side Gemini)
  app.post('/api/public/ask-mr-palapa', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (isPublicRateLimited(ip)) {
      res.status(429).json({
        error: 'Too many questions in a short time. Please wait a few minutes or sign in to PALAPA Workplace.',
      });
      return;
    }

    const parsed = publicAskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid question payload.',
      });
      return;
    }

    try {
      const reply = await generatePublicConciergeReply({
        history: parsed.data.history ?? [],
        prompt: parsed.data.prompt,
      });
      res.json(reply);
    } catch (error) {
      if (error instanceof GeminiServiceError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      console.error('POST /api/public/ask-mr-palapa failed:', error);
      res.status(500).json({ error: 'Unable to reach Mr. Palapa right now.' });
    }
  });

  // Workspace Usage Summary
  app.get('/api/workspaces/:orgId/usage', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }

    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await getWorkspaceUsageSummary(user.id, orgId);
      if (result.forbidden) {
        res.status(403).json({ error: 'Access denied for this workspace.' });
        return;
      }
      res.json({ usage: result.usage });
    } catch (error) {
      console.error('GET /api/workspaces/:orgId/usage failed:', error);
      res.status(500).json({ error: 'Failed to retrieve workspace usage.' });
    }
  });

  // Workspace Persisted Conversations
  app.get(
    '/api/workspaces/:orgId/conversations',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const [convResult, usageResult] = await Promise.all([
          listConversationsForOrg(user.id, orgId),
          getWorkspaceUsageSummary(user.id, orgId),
        ]);
        if (convResult.forbidden || usageResult.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({
          conversations: convResult.conversations,
          usage: usageResult.usage,
        });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/conversations failed:', error);
        res.status(500).json({ error: 'Failed to load conversations.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/conversations',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = createConversationSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid conversation request.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await createConversationForOrg({
          userId: user.id,
          organizationId: orgId,
          title: parsed.data.title,
          contextModule: parsed.data.contextModule,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.status(201).json({ conversation: result.conversation });
      } catch (error) {
        console.error('POST /api/workspaces/:orgId/conversations failed:', error);
        res.status(500).json({ error: 'Failed to create conversation.' });
      }
    },
  );

  app.get(
    '/api/workspaces/:orgId/conversations/:convId/messages',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const convId = Number(req.params['convId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(convId) || convId <= 0) {
        res.status(400).json({ error: 'Invalid conversation identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await getConversationMessages({
          userId: user.id,
          organizationId: orgId,
          conversationId: convId,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Conversation not found.' });
          return;
        }
        res.json({ conversation: result.conversation, messages: result.messages });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/conversations/:convId/messages failed:', error);
        res.status(500).json({ error: 'Failed to load conversation messages.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/conversations/:convId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const convId = Number(req.params['convId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(convId) || convId <= 0) {
        res.status(400).json({ error: 'Invalid conversation identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteConversationForOrg({
          userId: user.id,
          organizationId: orgId,
          conversationId: convId,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Permission denied to delete this conversation.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Conversation not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/conversations/:convId failed:', error);
        res.status(500).json({ error: 'Failed to delete conversation.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/conversations/:convId/messages',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const convId = Number(req.params['convId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(convId) || convId <= 0) {
        res.status(400).json({ error: 'Invalid conversation identifier.' });
        return;
      }

      const parsed = sendMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid message payload.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await sendWorkplaceChatMessage({
          userId: user.id,
          organizationId: orgId,
          conversationId: convId,
          prompt: parsed.data.prompt,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Conversation not found.' });
          return;
        }
        res.status(201).json({
          conversation: result.conversation,
          userMessage: result.userMessage,
          assistantMessage: result.assistantMessage,
          usage: result.usage,
        });
      } catch (error) {
        if (error instanceof QuotaExceededError) {
          res.status(429).json({ error: error.message });
          return;
        }
        if (error instanceof GeminiServiceError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/conversations/:convId/messages failed:', error);
        res.status(500).json({ error: 'Failed to generate AI response.' });
      }
    },
  );

  // Document Intelligence & Knowledge Center Routes
  app.get(
    '/api/workspaces/:orgId/documents',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const visRaw = String(req.query['visibility'] ?? 'all');
      const visibility =
        visRaw === 'private' || visRaw === 'organization' ? visRaw : 'all';
      const search = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await listAccessibleDocuments({
          userId: user.id,
          organizationId: orgId,
          visibility,
          search,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({
          documents: result.documents,
          quota: result.quota,
        });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/documents failed:', error);
        res.status(500).json({ error: 'Failed to load workspace documents.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/documents/upload',
    requireAuth,
    (req: AuthRequest, res: Response, next) => {
      uploadMiddleware.single('file')(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'File size exceeds the 10 MB upload limit.' });
            return;
          }
          res.status(400).json({ error: err.message });
          return;
        }
        if (err) {
          res.status(400).json({ error: 'Invalid file upload request.' });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'Please select a file to upload (PDF, DOCX, TXT, MD, or CSV).' });
        return;
      }

      const parsed = uploadMetadataSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid document metadata.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await ingestDocumentFromUpload({
          userId: user.id,
          organizationId: orgId,
          file: req.file,
          title: parsed.data.title,
          discipline: parsed.data.discipline,
          visibility: parsed.data.visibility,
          ipAddress: req.ip ?? null,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.status(201).json({
          document: result.document,
          quota: result.quota,
        });
      } catch (error) {
        if (error instanceof DocumentQuotaExceededError) {
          res.status(429).json({ error: error.message });
          return;
        }
        if (error instanceof DocumentExtractionError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        if (error instanceof GeminiServiceError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/documents/upload failed:', error);
        res.status(500).json({ error: 'Failed to process and index document.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/documents/note',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = createKnowledgeNoteSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid knowledge entry payload.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await ingestKnowledgeNote({
          userId: user.id,
          organizationId: orgId,
          title: parsed.data.title,
          discipline: parsed.data.discipline,
          visibility: parsed.data.visibility,
          content: parsed.data.content,
          ipAddress: req.ip ?? null,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.status(201).json({
          document: result.document,
          quota: result.quota,
        });
      } catch (error) {
        if (error instanceof DocumentQuotaExceededError) {
          res.status(429).json({ error: error.message });
          return;
        }
        if (error instanceof DocumentExtractionError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        if (error instanceof GeminiServiceError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/documents/note failed:', error);
        res.status(500).json({ error: 'Failed to save knowledge entry.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/documents/search',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = documentSearchSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid semantic search request.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await retrieveRelevantChunks({
          userId: user.id,
          organizationId: orgId,
          query: parsed.data.query,
          visibility: parsed.data.visibility,
          limit: 8,
          minSimilarity: 0.25,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ matches: result.matches });
      } catch (error) {
        if (error instanceof GeminiServiceError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/documents/search failed:', error);
        res.status(500).json({ error: 'Semantic search failed.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/documents/:docId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const docId = Number(req.params['docId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(docId) || docId <= 0) {
        res.status(400).json({ error: 'Invalid document identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteDocumentForOrg({
          userId: user.id,
          organizationId: orgId,
          documentId: docId,
          ipAddress: req.ip ?? null,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Permission denied to delete this document.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Document not found.' });
          return;
        }
        res.json({ ok: true, quota: result.quota });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/documents/:docId failed:', error);
        res.status(500).json({ error: 'Failed to delete document.' });
      }
    },
  );

  // Usage & Billing Routes
  app.get(
    '/api/workspaces/:orgId/billing',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await getWorkspaceBillingOverview(user.id, orgId);
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ billing: result.overview });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/billing failed:', error);
        res.status(500).json({ error: 'Failed to load workspace billing details.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/billing/checkout',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = checkoutPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid plan tier selected.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await createStripeCheckoutForWorkspace({
          userId: user.id,
          organizationId: orgId,
          targetPlanTier: parsed.data.planTier,
          appOrigin: resolveAppOrigin(req),
          ipAddress: req.ip ?? null,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Only workspace owners or admins can manage billing.' });
          return;
        }
        res.json(result);
      } catch (error) {
        if (
          error instanceof BillingConfigurationError ||
          error instanceof PlanConstraintError ||
          error instanceof BillingGatewayError
        ) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/billing/checkout failed:', error);
        res.status(500).json({ error: 'Failed to initiate plan change.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/billing/admin-assign',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = adminAssignPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid plan tier selected.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await assignPlanTierAsPlatformAdmin({
          actorUserId: user.id,
          isPlatformAdmin: user.isPlatformAdmin,
          organizationId: orgId,
          targetPlanTier: parsed.data.planTier,
          ipAddress: req.ip ?? null,
        });
        if (result.forbidden) {
          res.status(403).json({
            error: 'Platform Admin privileges and workspace admin access are required.',
          });
          return;
        }
        res.json({
          billing: result.overview,
          workspaces: result.workspaces,
        });
      } catch (error) {
        if (error instanceof PlanConstraintError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/billing/admin-assign failed:', error);
        res.status(500).json({ error: 'Failed to assign plan tier.' });
      }
    },
  );

  // Enterprise Admin, Team & Invite Routes
  app.get(
    '/api/workspaces/:orgId/team',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await listWorkspaceTeam(user.id, orgId);
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ team: result.team });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/team failed:', error);
        res.status(500).json({ error: 'Failed to load workspace team.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/team/invites',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }

      const parsed = createInviteSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid invitation payload.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await createWorkspaceInvite({
          userId: user.id,
          organizationId: orgId,
          email: parsed.data.email,
          role: parsed.data.role,
          appOrigin: resolveAppOrigin(req),
          ipAddress: req.ip ?? null,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Only workspace owners or admins can invite members.' });
          return;
        }
        res.status(201).json({
          invite: result.invite,
          inviteUrl: result.inviteUrl,
        });
      } catch (error) {
        if (error instanceof SeatLimitExceededError) {
          res.status(429).json({ error: error.message });
          return;
        }
        if (error instanceof InviteValidationError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('POST /api/workspaces/:orgId/team/invites failed:', error);
        res.status(500).json({ error: 'Failed to create workspace invitation.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/team/invites/:inviteId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const inviteId = Number(req.params['inviteId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(inviteId) || inviteId <= 0) {
        res.status(400).json({ error: 'Invalid invitation identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await revokeWorkspaceInvite({
          userId: user.id,
          organizationId: orgId,
          inviteId,
          ipAddress: req.ip ?? null,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Only workspace owners or admins can revoke invites.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Pending invitation not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/team/invites/:inviteId failed:', error);
        res.status(500).json({ error: 'Failed to revoke invitation.' });
      }
    },
  );

  app.patch(
    '/api/workspaces/:orgId/team/members/:memberId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const memberId = Number(req.params['memberId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(memberId) || memberId <= 0) {
        res.status(400).json({ error: 'Invalid member identifier.' });
        return;
      }

      const parsed = updateMemberRoleSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid role selection.',
        });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateMemberRole({
          userId: user.id,
          organizationId: orgId,
          memberId,
          newRole: parsed.data.role,
          ipAddress: req.ip ?? null,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Only workspace owners or admins can update member roles.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Workspace member not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        if (error instanceof InviteValidationError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('PATCH /api/workspaces/:orgId/team/members/:memberId failed:', error);
        res.status(500).json({ error: 'Failed to update member role.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/team/members/:memberId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const memberId = Number(req.params['memberId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(memberId) || memberId <= 0) {
        res.status(400).json({ error: 'Invalid member identifier.' });
        return;
      }

      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await removeWorkspaceMember({
          userId: user.id,
          organizationId: orgId,
          memberId,
          ipAddress: req.ip ?? null,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Only workspace owners or admins can remove members.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Workspace member not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        if (error instanceof InviteValidationError) {
          res.status(error.statusCode).json({ error: error.message });
          return;
        }
        console.error('DELETE /api/workspaces/:orgId/team/members/:memberId failed:', error);
        res.status(500).json({ error: 'Failed to remove workspace member.' });
      }
    },
  );

  app.post('/api/invites/accept', requireAuth, async (req: AuthRequest, res: Response) => {
    const parsed = acceptInviteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid invitation token.',
      });
      return;
    }

    try {
      const { user } = await loadSyncedIdentity(req);
      const accepted = await acceptWorkspaceInvite({
        userId: user.id,
        email: req.user?.email ?? user.email,
        emailVerified: Boolean(req.user?.email_verified),
        jobTitle: user.jobTitle,
        rawToken: parsed.data.token,
        ipAddress: req.ip ?? null,
      });
      const updatedIdentity = await loadSyncedIdentity(req);
      res.json({
        accepted,
        workspaces: updatedIdentity.workspaces,
      });
    } catch (error) {
      if (error instanceof SeatLimitExceededError) {
        res.status(429).json({ error: error.message });
        return;
      }
      if (error instanceof InviteValidationError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      console.error('POST /api/invites/accept failed:', error);
      res.status(500).json({ error: 'Failed to accept workspace invitation.' });
    }
  });

  // Public Contact Inquiry Persistence (rate-limited)
  app.post('/api/public/contact', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (isPublicRateLimited(ip)) {
      res.status(429).json({ error: 'Too many submissions in a short period. Please wait a moment.' });
      return;
    }

    const parsed = contactInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid inquiry fields.',
      });
      return;
    }

    try {
      const created = await submitPublicContactInquiry({
        fullName: parsed.data.fullName,
        organization: parsed.data.organization,
        email: parsed.data.email,
        inquiryType: parsed.data.inquiryType,
        subject: parsed.data.subject,
        message: parsed.data.message,
        ipAddress: req.ip ?? null,
      });
      res.status(201).json({
        referenceCode: created.referenceCode,
        createdAt: created.createdAt,
      });
    } catch (error) {
      console.error('POST /api/public/contact failed:', error);
      res.status(500).json({ error: 'Failed to save your inquiry. Please try again.' });
    }
  });

  app.get('/api/admin/inquiries', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await listContactInquiriesForAdmin(user.isPlatformAdmin);
      if (result.forbidden) {
        res.status(403).json({ error: 'Platform Admin privileges required.' });
        return;
      }
      res.json({ inquiries: result.inquiries });
    } catch (error) {
      console.error('GET /api/admin/inquiries failed:', error);
      res.status(500).json({ error: 'Failed to load contact inquiries.' });
    }
  });

  // Workspace Operational Overview
  app.get(
    '/api/workspaces/:orgId/overview',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await getWorkspaceOverviewData(user.id, orgId);
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ role: result.role, overview: result.overview });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/overview failed:', error);
        res.status(500).json({ error: 'Failed to load workspace overview.' });
      }
    },
  );

  // Assets Routes
  app.get('/api/workspaces/:orgId/assets', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await listAssetsForOrg(user.id, orgId);
      if (result.forbidden) {
        res.status(403).json({ error: 'Access denied for this workspace.' });
        return;
      }
      res.json({ role: result.role, assets: result.assets });
    } catch (error) {
      console.error('GET /api/workspaces/:orgId/assets failed:', error);
      res.status(500).json({ error: 'Failed to load workspace assets.' });
    }
  });

  app.post('/api/workspaces/:orgId/assets', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    const parsed = createAssetSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid asset fields.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await createAssetForOrg({
        userId: user.id,
        organizationId: orgId,
        tag: parsed.data.tag,
        name: parsed.data.name,
        unit: parsed.data.unit,
        criticality: parsed.data.criticality,
        condition: parsed.data.condition,
        tempC: parsed.data.tempC,
        vibrationMmS: parsed.data.vibrationMmS,
        lastInspectionNote: parsed.data.lastInspectionNote,
      });
      if (result.forbidden) {
        res.status(403).json({ error: 'Write permission required to add assets.' });
        return;
      }
      res.status(201).json({ asset: result.asset });
    } catch (error) {
      console.error('POST /api/workspaces/:orgId/assets failed:', error);
      res.status(500).json({ error: 'Failed to register asset.' });
    }
  });

  app.patch(
    '/api/workspaces/:orgId/assets/:assetId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const assetId = Number(req.params['assetId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(assetId) || assetId <= 0) {
        res.status(400).json({ error: 'Invalid asset identifier.' });
        return;
      }
      const parsed = updateAssetSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid asset update.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateAssetForOrg({
          userId: user.id,
          organizationId: orgId,
          assetId,
          ...parsed.data,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Write permission required to update assets.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Asset not found.' });
          return;
        }
        res.json({ asset: result.asset });
      } catch (error) {
        console.error('PATCH /api/workspaces/:orgId/assets/:assetId failed:', error);
        res.status(500).json({ error: 'Failed to update asset.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/assets/:assetId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const assetId = Number(req.params['assetId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(assetId) || assetId <= 0) {
        res.status(400).json({ error: 'Invalid asset identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteAssetForOrg(user.id, orgId, assetId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Engineer or Admin permission required to delete assets.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Asset not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/assets/:assetId failed:', error);
        res.status(500).json({ error: 'Failed to delete asset.' });
      }
    },
  );

  // Projects Routes
  app.get('/api/workspaces/:orgId/projects', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await listProjectsForOrg(user.id, orgId);
      if (result.forbidden) {
        res.status(403).json({ error: 'Access denied for this workspace.' });
        return;
      }
      res.json({ role: result.role, projects: result.projects });
    } catch (error) {
      console.error('GET /api/workspaces/:orgId/projects failed:', error);
      res.status(500).json({ error: 'Failed to load workspace projects.' });
    }
  });

  app.post('/api/workspaces/:orgId/projects', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid project payload.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await createProjectForOrg({
        userId: user.id,
        organizationId: orgId,
        name: parsed.data.name,
        stage: parsed.data.stage,
        lead: parsed.data.lead,
        dueLabel: parsed.data.dueLabel,
        notes: parsed.data.notes,
      });
      if (result.forbidden) {
        res.status(403).json({ error: 'Write permission required to create projects.' });
        return;
      }
      res.status(201).json({ project: result.project });
    } catch (error) {
      console.error('POST /api/workspaces/:orgId/projects failed:', error);
      res.status(500).json({ error: 'Failed to create project.' });
    }
  });

  app.patch(
    '/api/workspaces/:orgId/projects/:projectId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const projectId = Number(req.params['projectId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(projectId) || projectId <= 0) {
        res.status(400).json({ error: 'Invalid project identifier.' });
        return;
      }
      const parsed = updateProjectSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid project update.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateProjectForOrg({
          userId: user.id,
          organizationId: orgId,
          projectId,
          ...parsed.data,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Write permission required to update projects.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Project not found.' });
          return;
        }
        res.json({ project: result.project });
      } catch (error) {
        console.error('PATCH /api/workspaces/:orgId/projects/:projectId failed:', error);
        res.status(500).json({ error: 'Failed to update project.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/projects/:projectId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const projectId = Number(req.params['projectId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(projectId) || projectId <= 0) {
        res.status(400).json({ error: 'Invalid project identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteProjectForOrg(user.id, orgId, projectId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Engineer or Admin permission required to delete projects.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Project not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/projects/:projectId failed:', error);
        res.status(500).json({ error: 'Failed to delete project.' });
      }
    },
  );

  // Tasks Routes
  app.post('/api/workspaces/:orgId/tasks', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid task payload.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await createTaskForOrg({
        userId: user.id,
        organizationId: orgId,
        title: parsed.data.title,
        priority: parsed.data.priority,
        assetTag: parsed.data.assetTag,
      });
      if (result.forbidden) {
        res.status(403).json({ error: 'Write permission required to add tasks.' });
        return;
      }
      res.status(201).json({ task: result.task });
    } catch (error) {
      console.error('POST /api/workspaces/:orgId/tasks failed:', error);
      res.status(500).json({ error: 'Failed to add task.' });
    }
  });

  app.patch(
    '/api/workspaces/:orgId/tasks/:taskId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const taskId = Number(req.params['taskId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Invalid task identifier.' });
        return;
      }
      const parsed = updateTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid task completion status.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateTaskForOrg({
          userId: user.id,
          organizationId: orgId,
          taskId,
          done: parsed.data.done,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Write permission required to update tasks.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Task not found.' });
          return;
        }
        res.json({ task: result.task });
      } catch (error) {
        console.error('PATCH /api/workspaces/:orgId/tasks/:taskId failed:', error);
        res.status(500).json({ error: 'Failed to update task.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/tasks/:taskId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const taskId = Number(req.params['taskId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Invalid task identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteTaskForOrg(user.id, orgId, taskId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Write permission required to delete tasks.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Task not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/tasks/:taskId failed:', error);
        res.status(500).json({ error: 'Failed to delete task.' });
      }
    },
  );

  // Engineering Calculations Routes
  app.get(
    '/api/workspaces/:orgId/engineering/calculations',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await listEngineeringCalcs(user.id, orgId);
        if (result.forbidden) {
          res.status(403).json({ error: 'Access denied for this workspace.' });
          return;
        }
        res.json({ role: result.role, calculations: result.calculations });
      } catch (error) {
        console.error('GET /api/workspaces/:orgId/engineering/calculations failed:', error);
        res.status(500).json({ error: 'Failed to load calculations.' });
      }
    },
  );

  app.post(
    '/api/workspaces/:orgId/engineering/calculations',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      if (!Number.isInteger(orgId) || orgId <= 0) {
        res.status(400).json({ error: 'Invalid workspace identifier.' });
        return;
      }
      const parsed = saveEngineeringCalcSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid calculation values.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await saveEngineeringCalc({
          userId: user.id,
          organizationId: orgId,
          title: parsed.data.title,
          equipmentTag: parsed.data.equipmentTag,
          flowM3H: parsed.data.flowM3H,
          headM: parsed.data.headM,
          efficiencyPct: parsed.data.efficiencyPct,
          fluidDensityKgM3: parsed.data.fluidDensityKgM3,
          notes: parsed.data.notes,
        });
        if (result.forbidden) {
          res.status(403).json({ error: 'Write permission required to save calculations.' });
          return;
        }
        res.status(201).json({ calculation: result.calculation });
      } catch (error) {
        console.error('POST /api/workspaces/:orgId/engineering/calculations failed:', error);
        res.status(500).json({ error: 'Failed to save engineering calculation.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/engineering/calculations/:calcId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const calcId = Number(req.params['calcId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(calcId) || calcId <= 0) {
        res.status(400).json({ error: 'Invalid calculation identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteEngineeringCalc(user.id, orgId, calcId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Engineer or Admin permission required to delete calculations.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Calculation not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/engineering/calculations/:calcId failed:', error);
        res.status(500).json({ error: 'Failed to delete calculation.' });
      }
    },
  );

  // Reports Routes
  app.get('/api/workspaces/:orgId/reports', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await listReportsForOrg(user.id, orgId);
      if (result.forbidden) {
        res.status(403).json({ error: 'Access denied for this workspace.' });
        return;
      }
      res.json({
        role: result.role,
        reports: result.reports,
        liveContext: result.liveContext,
      });
    } catch (error) {
      console.error('GET /api/workspaces/:orgId/reports failed:', error);
      res.status(500).json({ error: 'Failed to load workspace reports.' });
    }
  });

  app.post('/api/workspaces/:orgId/reports', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid report payload.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await createReportForOrg({
        userId: user.id,
        organizationId: orgId,
        templateType: parsed.data.templateType,
        title: parsed.data.title,
        content: parsed.data.content,
      });
      if (result.forbidden) {
        res.status(403).json({ error: 'Write permission required to save reports.' });
        return;
      }
      res.status(201).json({ report: result.report });
    } catch (error) {
      console.error('POST /api/workspaces/:orgId/reports failed:', error);
      res.status(500).json({ error: 'Failed to save report.' });
    }
  });

  app.delete(
    '/api/workspaces/:orgId/reports/:reportId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const reportId = Number(req.params['reportId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(reportId) || reportId <= 0) {
        res.status(400).json({ error: 'Invalid report identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteReportForOrg(user.id, orgId, reportId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Engineer or Admin permission required to delete reports.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Report not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/reports/:reportId failed:', error);
        res.status(500).json({ error: 'Failed to delete report.' });
      }
    },
  );

  // Industrial Research Routes
  app.get('/api/workspaces/:orgId/research', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await listResearchStudiesForOrg(user.id, orgId);
      if (result.forbidden) {
        res.status(403).json({ error: 'Access denied for this workspace.' });
        return;
      }
      res.json({ role: result.role, studies: result.studies });
    } catch (error) {
      console.error('GET /api/workspaces/:orgId/research failed:', error);
      res.status(500).json({ error: 'Failed to load industrial research studies.' });
    }
  });

  app.post('/api/workspaces/:orgId/research', requireAuth, async (req: AuthRequest, res: Response) => {
    const orgId = Number(req.params['orgId']);
    if (!Number.isInteger(orgId) || orgId <= 0) {
      res.status(400).json({ error: 'Invalid workspace identifier.' });
      return;
    }
    const parsed = createResearchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid research study payload.' });
      return;
    }
    try {
      const { user } = await loadSyncedIdentity(req);
      const result = await createResearchStudyForOrg({
        userId: user.id,
        organizationId: orgId,
        title: parsed.data.title,
        discipline: parsed.data.discipline,
        hypothesis: parsed.data.hypothesis,
        status: parsed.data.status,
        findings: parsed.data.findings,
      });
      if (result.forbidden) {
        res.status(403).json({ error: 'Write permission required to log research studies.' });
        return;
      }
      res.status(201).json({ study: result.study });
    } catch (error) {
      console.error('POST /api/workspaces/:orgId/research failed:', error);
      res.status(500).json({ error: 'Failed to save research study.' });
    }
  });

  app.patch(
    '/api/workspaces/:orgId/research/:studyId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const studyId = Number(req.params['studyId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(studyId) || studyId <= 0) {
        res.status(400).json({ error: 'Invalid study identifier.' });
        return;
      }
      const parsed = updateResearchSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid research update.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await updateResearchStudyForOrg({
          userId: user.id,
          organizationId: orgId,
          studyId,
          ...parsed.data,
        });
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Write permission required to update studies.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Research study not found.' });
          return;
        }
        res.json({ study: result.study });
      } catch (error) {
        console.error('PATCH /api/workspaces/:orgId/research/:studyId failed:', error);
        res.status(500).json({ error: 'Failed to update research study.' });
      }
    },
  );

  app.delete(
    '/api/workspaces/:orgId/research/:studyId',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const orgId = Number(req.params['orgId']);
      const studyId = Number(req.params['studyId']);
      if (!Number.isInteger(orgId) || orgId <= 0 || !Number.isInteger(studyId) || studyId <= 0) {
        res.status(400).json({ error: 'Invalid study identifier.' });
        return;
      }
      try {
        const { user } = await loadSyncedIdentity(req);
        const result = await deleteResearchStudyForOrg(user.id, orgId, studyId);
        if (result.status === 'forbidden') {
          res.status(403).json({ error: 'Engineer or Admin permission required to delete studies.' });
          return;
        }
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Research study not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('DELETE /api/workspaces/:orgId/research/:studyId failed:', error);
        res.status(500).json({ error: 'Failed to delete research study.' });
      }
    },
  );

  // Guard unknown /api/* paths from falling through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PALAPA server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
