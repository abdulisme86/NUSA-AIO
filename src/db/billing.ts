import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { getCurrentBillingMonth } from './chat.ts';
import { db } from './index.ts';
import {
  auditLogs,
  documents,
  memberships,
  organizations,
  subscriptions,
  usageEvents,
  users,
  type AccountType,
  type PlanTier,
} from './schema.ts';
import { listWorkspacesForUserId, PLAN_LIMITS } from './workspace.ts';

export interface PlanCatalogItem {
  tier: PlanTier;
  label: string;
  accountType: AccountType;
  monthlyPriceUsd: number;
  billingCycleLabel: string;
  description: string;
  limits: {
    monthlyMessageLimit: number;
    documentLimit: number;
    storageMbLimit: number;
    seatLimit: number;
  };
  features: string[];
}

export const PLAN_CATALOG: Record<PlanTier, PlanCatalogItem> = {
  personal_free: {
    tier: 'personal_free',
    label: PLAN_LIMITS.personal_free.label,
    accountType: 'personal',
    monthlyPriceUsd: 0,
    billingCycleLabel: 'Free forever',
    description: 'Essential AI industrial engineering assistant for individual evaluation.',
    limits: {
      monthlyMessageLimit: PLAN_LIMITS.personal_free.monthlyMessageLimit,
      documentLimit: PLAN_LIMITS.personal_free.documentLimit,
      storageMbLimit: PLAN_LIMITS.personal_free.storageMbLimit,
      seatLimit: PLAN_LIMITS.personal_free.seatLimit,
    },
    features: [
      '50 AI assistant messages per month',
      'Up to 5 indexed technical documents (50 MB)',
      '1 personal workspace seat',
      'Private engineering knowledge notes',
    ],
  },
  personal_pro: {
    tier: 'personal_pro',
    label: PLAN_LIMITS.personal_pro.label,
    accountType: 'personal',
    monthlyPriceUsd: 29,
    billingCycleLabel: '$29 / month',
    description: 'Expanded capacity for solo reliability engineers, consultants, and plant specialists.',
    limits: {
      monthlyMessageLimit: PLAN_LIMITS.personal_pro.monthlyMessageLimit,
      documentLimit: PLAN_LIMITS.personal_pro.documentLimit,
      storageMbLimit: PLAN_LIMITS.personal_pro.storageMbLimit,
      seatLimit: PLAN_LIMITS.personal_pro.seatLimit,
    },
    features: [
      '1,000 AI assistant messages per month',
      'Up to 100 indexed technical documents (1 GB)',
      'Priority semantic RAG retrieval across SOPs & P&IDs',
      'Persistent multi-turn technical sessions',
    ],
  },
  enterprise_medium: {
    tier: 'enterprise_medium',
    label: PLAN_LIMITS.enterprise_medium.label,
    accountType: 'enterprise',
    monthlyPriceUsd: 299,
    billingCycleLabel: '$299 / month',
    description: 'Multi-user collaborative workspace for plant operations and reliability teams.',
    limits: {
      monthlyMessageLimit: PLAN_LIMITS.enterprise_medium.monthlyMessageLimit,
      documentLimit: PLAN_LIMITS.enterprise_medium.documentLimit,
      storageMbLimit: PLAN_LIMITS.enterprise_medium.storageMbLimit,
      seatLimit: PLAN_LIMITS.enterprise_medium.seatLimit,
    },
    features: [
      '15,000 AI assistant messages per month',
      'Up to 1,000 shared & private documents (10 GB)',
      'Up to 25 team seats with RBAC & invite links',
      'Organization-wide Knowledge Center & audit trail',
    ],
  },
  enterprise_large: {
    tier: 'enterprise_large',
    label: PLAN_LIMITS.enterprise_large.label,
    accountType: 'enterprise',
    monthlyPriceUsd: 899,
    billingCycleLabel: '$899 / month',
    description: 'Plant-wide and multi-site industrial intelligence scale for large enterprises.',
    limits: {
      monthlyMessageLimit: PLAN_LIMITS.enterprise_large.monthlyMessageLimit,
      documentLimit: PLAN_LIMITS.enterprise_large.documentLimit,
      storageMbLimit: PLAN_LIMITS.enterprise_large.storageMbLimit,
      seatLimit: PLAN_LIMITS.enterprise_large.seatLimit,
    },
    features: [
      '100,000 AI assistant messages per month',
      'Up to 10,000 indexed engineering documents (100 GB)',
      'Up to 250 enterprise seats across sites',
      'Full governance controls, RBAC & security audit logging',
    ],
  },
};

export class BillingConfigurationError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = 'BillingConfigurationError';
    this.statusCode = 503;
  }
}

export class PlanConstraintError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = 'PlanConstraintError';
    this.statusCode = 409;
  }
}

export class BillingGatewayError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'BillingGatewayError';
    this.statusCode = statusCode;
  }
}

async function computeOrgUsageSnapshot(organizationId: number) {
  const billingMonth = getCurrentBillingMonth();

  const [[chatAgg], [docAgg], [seatAgg]] = await Promise.all([
    db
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
      ),
    db
      .select({
        documentsUsed: sql<number>`cast(count(*) as integer)`,
        storageBytesUsed: sql<number>`cast(coalesce(sum(${documents.sizeBytes}), 0) as integer)`,
      })
      .from(documents)
      .where(eq(documents.organizationId, organizationId)),
    db
      .select({
        seatsUsed: sql<number>`cast(count(*) as integer)`,
      })
      .from(memberships)
      .where(and(eq(memberships.organizationId, organizationId), eq(memberships.status, 'active'))),
  ]);

  return {
    billingMonth,
    messagesUsed: chatAgg?.messagesUsed ?? 0,
    tokensUsed: chatAgg?.tokensUsed ?? 0,
    documentsUsed: docAgg?.documentsUsed ?? 0,
    storageBytesUsed: docAgg?.storageBytesUsed ?? 0,
    seatsUsed: seatAgg?.seatsUsed ?? 0,
  };
}

export async function getWorkspaceBillingOverview(userId: number, organizationId: number) {
  try {
    const [ctx] = await db
      .select({
        organizationId: organizations.id,
        organizationName: organizations.name,
        accountType: organizations.accountType,
        planTier: organizations.planTier,
        role: memberships.role,
        isPlatformAdmin: users.isPlatformAdmin,
        userEmail: users.email,
        subscriptionStatus: subscriptions.status,
        monthlyMessageLimit: subscriptions.monthlyMessageLimit,
        documentLimit: subscriptions.documentLimit,
        storageMbLimit: subscriptions.storageMbLimit,
        seatLimit: subscriptions.seatLimit,
        currentPeriodEnd: subscriptions.currentPeriodEnd,
        hasStripeSubscription: sql<boolean>`(${subscriptions.stripeSubscriptionId} is not null)`,
      })
      .from(memberships)
      .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
      .innerJoin(users, eq(memberships.userId, users.id))
      .leftJoin(subscriptions, eq(organizations.id, subscriptions.organizationId))
      .where(
        and(
          eq(memberships.organizationId, organizationId),
          eq(memberships.userId, userId),
          eq(memberships.status, 'active'),
        ),
      )
      .limit(1);

    if (!ctx) {
      return { forbidden: true as const };
    }

    const defaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
    const usage = await computeOrgUsageSnapshot(organizationId);
    const stripeConfigured = Boolean(process.env['STRIPE_SECRET_KEY']?.trim());

    return {
      forbidden: false as const,
      overview: {
        organizationId: ctx.organizationId,
        organizationName: ctx.organizationName,
        accountType: ctx.accountType,
        planTier: ctx.planTier,
        planLabel: defaults.label,
        subscriptionStatus: ctx.subscriptionStatus ?? 'active',
        role: ctx.role,
        canManageBilling: ctx.role === 'owner' || ctx.role === 'admin',
        isPlatformAdmin: ctx.isPlatformAdmin,
        stripeConfigured,
        hasStripeSubscription: Boolean(ctx.hasStripeSubscription),
        currentPeriodEnd: ctx.currentPeriodEnd ? ctx.currentPeriodEnd.toISOString() : null,
        limits: {
          monthlyMessageLimit: ctx.monthlyMessageLimit ?? defaults.monthlyMessageLimit,
          documentLimit: ctx.documentLimit ?? defaults.documentLimit,
          storageMbLimit: ctx.storageMbLimit ?? defaults.storageMbLimit,
          seatLimit: ctx.seatLimit ?? defaults.seatLimit,
        },
        usage,
        plans: Object.values(PLAN_CATALOG),
      },
    };
  } catch (error) {
    console.error('Failed to load workspace billing overview:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function switchWorkspaceToPlan(params: {
  actorUserId: number | null;
  organizationId: number;
  targetPlanTier: PlanTier;
  source: 'free_downgrade' | 'platform_admin' | 'stripe_webhook';
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  ipAddress?: string | null;
}) {
  const targetCatalog = PLAN_CATALOG[params.targetPlanTier];
  if (!targetCatalog) {
    throw new PlanConstraintError('Requested plan tier is invalid.');
  }

  const snapshot = await computeOrgUsageSnapshot(params.organizationId);
  if (snapshot.seatsUsed > targetCatalog.limits.seatLimit) {
    throw new PlanConstraintError(
      `Cannot switch to ${targetCatalog.label}: workspace has ${snapshot.seatsUsed} active members, but the plan allows ${targetCatalog.limits.seatLimit}. Remove members first.`,
    );
  }
  if (snapshot.documentsUsed > targetCatalog.limits.documentLimit) {
    throw new PlanConstraintError(
      `Cannot switch to ${targetCatalog.label}: workspace has ${snapshot.documentsUsed} documents, exceeding the limit of ${targetCatalog.limits.documentLimit}. Delete older documents first.`,
    );
  }
  const usedMb = Math.ceil(snapshot.storageBytesUsed / (1024 * 1024));
  if (usedMb > targetCatalog.limits.storageMbLimit) {
    throw new PlanConstraintError(
      `Cannot switch to ${targetCatalog.label}: workspace uses ${usedMb} MB of document storage, exceeding the limit of ${targetCatalog.limits.storageMbLimit} MB.`,
    );
  }

  const now = new Date();
  const nextPeriodEnd =
    params.targetPlanTier === 'personal_free'
      ? null
      : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await db.transaction(async (tx) => {
    await tx
      .update(organizations)
      .set({
        planTier: params.targetPlanTier,
        accountType: targetCatalog.accountType,
        updatedAt: now,
      })
      .where(eq(organizations.id, params.organizationId));

    await tx
      .insert(subscriptions)
      .values({
        organizationId: params.organizationId,
        planTier: params.targetPlanTier,
        status: 'active',
        monthlyMessageLimit: targetCatalog.limits.monthlyMessageLimit,
        documentLimit: targetCatalog.limits.documentLimit,
        storageMbLimit: targetCatalog.limits.storageMbLimit,
        seatLimit: targetCatalog.limits.seatLimit,
        stripeCustomerId: params.stripeCustomerId ?? null,
        stripeSubscriptionId: params.stripeSubscriptionId ?? null,
        currentPeriodStart: now,
        currentPeriodEnd: nextPeriodEnd,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: subscriptions.organizationId,
        set: {
          planTier: params.targetPlanTier,
          status: 'active',
          monthlyMessageLimit: targetCatalog.limits.monthlyMessageLimit,
          documentLimit: targetCatalog.limits.documentLimit,
          storageMbLimit: targetCatalog.limits.storageMbLimit,
          seatLimit: targetCatalog.limits.seatLimit,
          ...(params.stripeCustomerId !== undefined
            ? { stripeCustomerId: params.stripeCustomerId }
            : {}),
          ...(params.stripeSubscriptionId !== undefined
            ? { stripeSubscriptionId: params.stripeSubscriptionId }
            : {}),
          currentPeriodStart: now,
          currentPeriodEnd: nextPeriodEnd,
          updatedAt: now,
        },
      });

    await tx.insert(auditLogs).values({
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: 'billing.plan_changed',
      targetType: 'organization',
      targetId: String(params.organizationId),
      metadataJson: {
        targetPlanTier: params.targetPlanTier,
        source: params.source,
      },
      ipAddress: params.ipAddress ?? null,
    });
  });

  if (params.actorUserId) {
    const [overviewResult, workspaces] = await Promise.all([
      getWorkspaceBillingOverview(params.actorUserId, params.organizationId),
      listWorkspacesForUserId(params.actorUserId),
    ]);
    return {
      overview: overviewResult.forbidden ? undefined : overviewResult.overview,
      workspaces,
    };
  }
  return {};
}

export async function assignPlanTierAsPlatformAdmin(params: {
  actorUserId: number;
  isPlatformAdmin: boolean;
  organizationId: number;
  targetPlanTier: PlanTier;
  ipAddress?: string | null;
}) {
  if (!params.isPlatformAdmin) {
    return { forbidden: true as const };
  }

  const [membership] = await db
    .select({ role: memberships.role })
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, params.organizationId),
        eq(memberships.userId, params.actorUserId),
        eq(memberships.status, 'active'),
      ),
    )
    .limit(1);

  if (!membership || (membership.role !== 'owner' && membership.role !== 'admin')) {
    return { forbidden: true as const };
  }

  const updated = await switchWorkspaceToPlan({
    actorUserId: params.actorUserId,
    organizationId: params.organizationId,
    targetPlanTier: params.targetPlanTier,
    source: 'platform_admin',
    ipAddress: params.ipAddress,
  });

  return {
    forbidden: false as const,
    ...updated,
  };
}

export async function createStripeCheckoutForWorkspace(params: {
  userId: number;
  organizationId: number;
  targetPlanTier: PlanTier;
  appOrigin: string;
  ipAddress?: string | null;
}) {
  const [ctx] = await db
    .select({
      role: memberships.role,
      userEmail: users.email,
      orgName: organizations.name,
      stripeCustomerId: subscriptions.stripeCustomerId,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .leftJoin(subscriptions, eq(organizations.id, subscriptions.organizationId))
    .where(
      and(
        eq(memberships.organizationId, params.organizationId),
        eq(memberships.userId, params.userId),
        eq(memberships.status, 'active'),
      ),
    )
    .limit(1);

  if (!ctx || (ctx.role !== 'owner' && ctx.role !== 'admin')) {
    return { forbidden: true as const };
  }

  const plan = PLAN_CATALOG[params.targetPlanTier];
  if (!plan) {
    throw new PlanConstraintError('Invalid plan tier selected.');
  }

  // Downgrade to Personal Free directly without Stripe Checkout
  if (plan.monthlyPriceUsd === 0) {
    const updated = await switchWorkspaceToPlan({
      actorUserId: params.userId,
      organizationId: params.organizationId,
      targetPlanTier: 'personal_free',
      source: 'free_downgrade',
      stripeSubscriptionId: null,
      ipAddress: params.ipAddress,
    });
    return {
      forbidden: false as const,
      mode: 'switched' as const,
      ...updated,
    };
  }

  const stripeSecretKey = process.env['STRIPE_SECRET_KEY']?.trim();
  if (!stripeSecretKey) {
    throw new BillingConfigurationError(
      'Stripe Checkout is not configured yet. Add STRIPE_SECRET_KEY in Settings > Secrets, or ask a Platform Admin to assign a plan tier.',
    );
  }

  const baseOrigin = params.appOrigin.replace(/\/+$/, '');
  const form = new URLSearchParams();
  form.set('mode', 'subscription');
  form.set(
    'success_url',
    `${baseOrigin}/workplace/billing?checkout=success&tier=${encodeURIComponent(plan.tier)}`,
  );
  form.set('cancel_url', `${baseOrigin}/workplace/billing?checkout=cancelled`);
  form.set('client_reference_id', `${params.organizationId}:${plan.tier}`);
  if (ctx.stripeCustomerId) {
    form.set('customer', ctx.stripeCustomerId);
  } else if (ctx.userEmail) {
    form.set('customer_email', ctx.userEmail);
  }
  form.set('line_items[0][price_data][currency]', 'usd');
  form.set('line_items[0][price_data][unit_amount]', String(plan.monthlyPriceUsd * 100));
  form.set('line_items[0][price_data][recurring][interval]', 'month');
  form.set('line_items[0][price_data][product_data][name]', `PALAPA Workplace — ${plan.label}`);
  form.set('line_items[0][price_data][product_data][description]', plan.description);
  form.set('line_items[0][quantity]', '1');
  form.set('metadata[organizationId]', String(params.organizationId));
  form.set('metadata[planTier]', plan.tier);
  form.set('metadata[actorUserId]', String(params.userId));
  form.set('subscription_data[metadata][organizationId]', String(params.organizationId));
  form.set('subscription_data[metadata][planTier]', plan.tier);

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });

  const payload = (await response.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.url) {
    throw new BillingGatewayError(
      payload.error?.message || 'Unable to start Stripe Checkout session.',
      response.status >= 400 && response.status < 500 ? 400 : 502,
    );
  }

  await db.insert(auditLogs).values({
    organizationId: params.organizationId,
    actorUserId: params.userId,
    action: 'billing.checkout_initiated',
    targetType: 'organization',
    targetId: String(params.organizationId),
    metadataJson: { targetPlanTier: plan.tier, sessionId: payload.id ?? null },
    ipAddress: params.ipAddress ?? null,
  });

  return {
    forbidden: false as const,
    mode: 'checkout' as const,
    checkoutUrl: payload.url,
    sessionId: payload.id ?? null,
  };
}

export function verifyStripeWebhookSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string,
): boolean {
  if (!signatureHeader) return false;
  const parts = signatureHeader.split(',').map((part) => part.trim());
  let timestamp: string | null = null;
  const signatures: string[] = [];

  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key === 't' && value) {
      timestamp = value;
    } else if (key === 'v1' && value) {
      signatures.push(value);
    }
  }

  if (!timestamp || signatures.length === 0) return false;
  const tsSeconds = Number(timestamp);
  if (!Number.isFinite(tsSeconds)) return false;

  // Reject signatures older/newer than 5 minutes
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - tsSeconds) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawBody.toString('utf8')}`;
  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  for (const sig of signatures) {
    if (sig.length !== expectedHex.length) continue;
    try {
      const candidateBuf = Buffer.from(sig, 'hex');
      if (
        candidateBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candidateBuf, expectedBuf)
      ) {
        return true;
      }
    } catch {
      // Ignore malformed hex string
    }
  }

  return false;
}

export async function handleStripeWebhookEvent(
  rawBody: Buffer,
  signatureHeader: string | undefined,
) {
  const webhookSecret = process.env['STRIPE_WEBHOOK_SECRET']?.trim();
  if (!webhookSecret) {
    throw new BillingConfigurationError('Stripe webhook secret is not configured.');
  }

  const valid = verifyStripeWebhookSignature(rawBody, signatureHeader, webhookSecret);
  if (!valid) {
    return { verified: false as const };
  }

  const event = JSON.parse(rawBody.toString('utf8')) as {
    type?: string;
    data?: {
      object?: {
        id?: string;
        customer?: string;
        subscription?: string;
        metadata?: Record<string, string | undefined>;
      };
    };
  };

  const eventType = event.type;
  const obj = event.data?.object;

  if (eventType === 'checkout.session.completed' && obj?.metadata) {
    const organizationId = Number(obj.metadata['organizationId']);
    const planTierRaw = obj.metadata['planTier'] as PlanTier | undefined;
    const actorUserId = Number(obj.metadata['actorUserId']);

    if (
      Number.isInteger(organizationId) &&
      organizationId > 0 &&
      planTierRaw &&
      planTierRaw in PLAN_CATALOG
    ) {
      await switchWorkspaceToPlan({
        actorUserId: Number.isInteger(actorUserId) && actorUserId > 0 ? actorUserId : null,
        organizationId,
        targetPlanTier: planTierRaw,
        source: 'stripe_webhook',
        stripeCustomerId: typeof obj.customer === 'string' ? obj.customer : null,
        stripeSubscriptionId: typeof obj.subscription === 'string' ? obj.subscription : null,
      });
    }
  } else if (eventType === 'customer.subscription.deleted' && obj?.id) {
    const [sub] = await db
      .select({ organizationId: subscriptions.organizationId })
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, obj.id))
      .limit(1);

    if (sub) {
      await db
        .update(subscriptions)
        .set({ status: 'canceled', updatedAt: new Date() })
        .where(eq(subscriptions.organizationId, sub.organizationId));
    }
  }

  return { verified: true as const, received: true };
}
