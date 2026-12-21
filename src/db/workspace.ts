import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  memberships,
  organizations,
  subscriptions,
  users,
  type AccountType,
  type MembershipRole,
  type PlanTier,
} from './schema.ts';

export const PLAN_LIMITS: Record<
  PlanTier,
  {
    label: string;
    accountType: AccountType;
    monthlyMessageLimit: number;
    documentLimit: number;
    storageMbLimit: number;
    seatLimit: number;
  }
> = {
  personal_free: {
    label: 'Personal Free',
    accountType: 'personal',
    monthlyMessageLimit: 50,
    documentLimit: 5,
    storageMbLimit: 50,
    seatLimit: 1,
  },
  personal_pro: {
    label: 'Personal Pro',
    accountType: 'personal',
    monthlyMessageLimit: 1000,
    documentLimit: 100,
    storageMbLimit: 1024,
    seatLimit: 1,
  },
  enterprise_medium: {
    label: 'Enterprise Medium',
    accountType: 'enterprise',
    monthlyMessageLimit: 15000,
    documentLimit: 1000,
    storageMbLimit: 10240,
    seatLimit: 25,
  },
  enterprise_large: {
    label: 'Enterprise Large',
    accountType: 'enterprise',
    monthlyMessageLimit: 100000,
    documentLimit: 10000,
    storageMbLimit: 102400,
    seatLimit: 250,
  },
};

const INITIAL_PLATFORM_ADMIN_EMAIL = 'abd.rohman86@gmail.com';

export interface WorkspaceSummary {
  organizationId: number;
  slug: string;
  name: string;
  accountType: AccountType;
  planTier: PlanTier;
  planLabel: string;
  industrySector: string;
  role: MembershipRole;
  workspacePersona: string;
  subscriptionStatus: string;
  limits: {
    monthlyMessageLimit: number;
    documentLimit: number;
    storageMbLimit: number;
    seatLimit: number;
  };
}

function makeSlug(base: string, suffix: string): string {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${cleaned || 'workspace'}-${suffix}`;
}

export async function syncAuthenticatedUser(params: {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string | null;
  photoUrl?: string | null;
  ipAddress?: string | null;
}) {
  try {
    const cleanEmail = params.email.trim().toLowerCase() || `${params.uid}@users.local`;
    const cleanName = (params.displayName || cleanEmail.split('@')[0] || 'PALAPA Engineer')
      .trim()
      .slice(0, 120);
    const shouldBePlatformAdmin =
      params.emailVerified && cleanEmail === INITIAL_PLATFORM_ADMIN_EMAIL;

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid))
      .limit(1);

    const isNewUser = existingUser.length === 0;

    const [upsertedUser] = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: cleanEmail,
        displayName: cleanName,
        photoUrl: params.photoUrl ?? null,
        isPlatformAdmin: shouldBePlatformAdmin,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: cleanEmail,
          displayName: cleanName,
          photoUrl: params.photoUrl ?? null,
          ...(shouldBePlatformAdmin ? { isPlatformAdmin: true } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    const existingMemberships = await db
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.userId, upsertedUser.id), eq(memberships.status, 'active')))
      .limit(1);

    if (existingMemberships.length === 0) {
      await db.transaction(async (tx) => {
        const defaultName = `${cleanName} Workspace`;
        const slugSuffix = `${upsertedUser.id}-${Date.now().toString(36).slice(-4)}`;
        const [org] = await tx
          .insert(organizations)
          .values({
            slug: makeSlug(cleanName, slugSuffix),
            name: defaultName,
            accountType: 'personal',
            planTier: 'personal_free',
            ownerUserId: upsertedUser.id,
            industrySector: 'Process & Manufacturing',
          })
          .returning();

        await tx.insert(memberships).values({
          organizationId: org.id,
          userId: upsertedUser.id,
          role: 'owner',
          workspacePersona: upsertedUser.jobTitle,
          status: 'active',
        });

        const limits = PLAN_LIMITS.personal_free;
        await tx.insert(subscriptions).values({
          organizationId: org.id,
          planTier: 'personal_free',
          status: 'active',
          monthlyMessageLimit: limits.monthlyMessageLimit,
          documentLimit: limits.documentLimit,
          storageMbLimit: limits.storageMbLimit,
          seatLimit: limits.seatLimit,
        });

        await tx.insert(auditLogs).values({
          organizationId: org.id,
          actorUserId: upsertedUser.id,
          action: 'workspace.provisioned',
          targetType: 'organization',
          targetId: String(org.id),
          metadataJson: { planTier: 'personal_free', automatic: true },
          ipAddress: params.ipAddress ?? null,
        });
      });
    } else if (isNewUser) {
      await db.insert(auditLogs).values({
        actorUserId: upsertedUser.id,
        action: 'user.registered',
        targetType: 'user',
        targetId: String(upsertedUser.id),
        ipAddress: params.ipAddress ?? null,
      });
    }

    const workspaces = await listWorkspacesForUserId(upsertedUser.id);
    return { user: upsertedUser, workspaces };
  } catch (error) {
    console.error('Database user/workspace sync failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listWorkspacesForUserId(userId: number): Promise<WorkspaceSummary[]> {
  try {
    const rows = await db
      .select({
        organizationId: organizations.id,
        slug: organizations.slug,
        name: organizations.name,
        accountType: organizations.accountType,
        planTier: organizations.planTier,
        industrySector: organizations.industrySector,
        role: memberships.role,
        workspacePersona: memberships.workspacePersona,
        subscriptionStatus: subscriptions.status,
        monthlyMessageLimit: subscriptions.monthlyMessageLimit,
        documentLimit: subscriptions.documentLimit,
        storageMbLimit: subscriptions.storageMbLimit,
        seatLimit: subscriptions.seatLimit,
      })
      .from(memberships)
      .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
      .leftJoin(subscriptions, eq(organizations.id, subscriptions.organizationId))
      .where(and(eq(memberships.userId, userId), eq(memberships.status, 'active')))
      .orderBy(organizations.id);

    return rows.map((row) => {
      const defaults = PLAN_LIMITS[row.planTier] ?? PLAN_LIMITS.personal_free;
      return {
        organizationId: row.organizationId,
        slug: row.slug,
        name: row.name,
        accountType: row.accountType,
        planTier: row.planTier,
        planLabel: defaults.label,
        industrySector: row.industrySector,
        role: row.role,
        workspacePersona: row.workspacePersona,
        subscriptionStatus: row.subscriptionStatus ?? 'active',
        limits: {
          monthlyMessageLimit: row.monthlyMessageLimit ?? defaults.monthlyMessageLimit,
          documentLimit: row.documentLimit ?? defaults.documentLimit,
          storageMbLimit: row.storageMbLimit ?? defaults.storageMbLimit,
          seatLimit: row.seatLimit ?? defaults.seatLimit,
        },
      };
    });
  } catch (error) {
    console.error('Failed to list workspaces for user:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createWorkspaceForUser(params: {
  userId: number;
  name: string;
  accountType: AccountType;
  industrySector: string;
  workspacePersona: string;
  ipAddress?: string | null;
}) {
  try {
    const planTier: PlanTier =
      params.accountType === 'enterprise' ? 'enterprise_medium' : 'personal_free';
    const limits = PLAN_LIMITS[planTier];

    const createdOrg = await db.transaction(async (tx) => {
      const suffix = `${params.userId}-${Date.now().toString(36).slice(-4)}`;
      const [org] = await tx
        .insert(organizations)
        .values({
          slug: makeSlug(params.name, suffix),
          name: params.name.trim(),
          accountType: params.accountType,
          planTier,
          ownerUserId: params.userId,
          industrySector: params.industrySector.trim(),
        })
        .returning();

      await tx.insert(memberships).values({
        organizationId: org.id,
        userId: params.userId,
        role: 'owner',
        workspacePersona: params.workspacePersona.trim(),
        status: 'active',
      });

      await tx.insert(subscriptions).values({
        organizationId: org.id,
        planTier,
        status: 'active',
        monthlyMessageLimit: limits.monthlyMessageLimit,
        documentLimit: limits.documentLimit,
        storageMbLimit: limits.storageMbLimit,
        seatLimit: limits.seatLimit,
      });

      await tx.insert(auditLogs).values({
        organizationId: org.id,
        actorUserId: params.userId,
        action: 'workspace.created',
        targetType: 'organization',
        targetId: String(org.id),
        metadataJson: { accountType: params.accountType, planTier },
        ipAddress: params.ipAddress ?? null,
      });

      return org;
    });

    const workspaces = await listWorkspacesForUserId(params.userId);
    return {
      createdOrganizationId: createdOrg.id,
      workspaces,
    };
  } catch (error) {
    console.error('Failed to create workspace:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateWorkspacePreferences(params: {
  userId: number;
  organizationId: number;
  displayName?: string;
  jobTitle?: string;
  workspaceName?: string;
  industrySector?: string;
  workspacePersona?: string;
  ipAddress?: string | null;
}) {
  try {
    const [membership] = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, params.organizationId),
          eq(memberships.userId, params.userId),
          eq(memberships.status, 'active'),
        ),
      )
      .limit(1);

    if (!membership) {
      return { forbidden: true as const };
    }

    await db.transaction(async (tx) => {
      if (params.displayName !== undefined || params.jobTitle !== undefined) {
        await tx
          .update(users)
          .set({
            ...(params.displayName !== undefined ? { displayName: params.displayName.trim() } : {}),
            ...(params.jobTitle !== undefined ? { jobTitle: params.jobTitle.trim() } : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.userId));
      }

      if (params.workspacePersona !== undefined) {
        await tx
          .update(memberships)
          .set({
            workspacePersona: params.workspacePersona.trim(),
            updatedAt: new Date(),
          })
          .where(eq(memberships.id, membership.id));
      }

      if (
        (params.workspaceName !== undefined || params.industrySector !== undefined) &&
        (membership.role === 'owner' || membership.role === 'admin')
      ) {
        await tx
          .update(organizations)
          .set({
            ...(params.workspaceName !== undefined ? { name: params.workspaceName.trim() } : {}),
            ...(params.industrySector !== undefined
              ? { industrySector: params.industrySector.trim() }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(organizations.id, params.organizationId));
      }

      await tx.insert(auditLogs).values({
        organizationId: params.organizationId,
        actorUserId: params.userId,
        action: 'workspace.preferences_updated',
        targetType: 'organization',
        targetId: String(params.organizationId),
        ipAddress: params.ipAddress ?? null,
      });
    });

    const [updatedUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, params.userId))
      .limit(1);
    const workspaces = await listWorkspacesForUserId(params.userId);
    return {
      forbidden: false as const,
      user: updatedUser,
      workspaces,
    };
  } catch (error) {
    console.error('Failed to update workspace preferences:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listRecentAuditLogsForOrg(userId: number, organizationId: number) {
  try {
    const [membership] = await db
      .select({ role: memberships.role })
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, organizationId),
          eq(memberships.userId, userId),
          eq(memberships.status, 'active'),
        ),
      )
      .limit(1);

    if (!membership) {
      return { forbidden: true as const, logs: [] };
    }

    const logs = await db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        createdAt: auditLogs.createdAt,
        actorName: users.displayName,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorUserId, users.id))
      .where(eq(auditLogs.organizationId, organizationId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(15);

    return { forbidden: false as const, logs };
  } catch (error) {
    console.error('Failed to load audit logs:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
