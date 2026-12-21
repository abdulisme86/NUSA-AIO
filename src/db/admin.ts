import crypto from 'node:crypto';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  memberships,
  organizations,
  subscriptions,
  users,
  workspaceInvites,
  type MembershipRole,
} from './schema.ts';
import { PLAN_LIMITS } from './workspace.ts';

export class SeatLimitExceededError extends Error {
  used: number;
  limit: number;

  constructor(used: number, limit: number) {
    super(
      `Workspace seat limit reached (${used}/${limit}). Upgrade to a higher Enterprise plan or revoke pending invites.`,
    );
    this.name = 'SeatLimitExceededError';
    this.used = used;
    this.limit = limit;
  }
}

export class InviteValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'InviteValidationError';
    this.statusCode = statusCode;
  }
}

function hashInviteToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

async function getAdminOrgContext(userId: number, organizationId: number) {
  const [ctx] = await db
    .select({
      organizationId: organizations.id,
      organizationName: organizations.name,
      accountType: organizations.accountType,
      planTier: organizations.planTier,
      ownerUserId: organizations.ownerUserId,
      role: memberships.role,
      seatLimit: subscriptions.seatLimit,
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

  return ctx ?? null;
}

async function getSeatAllocation(organizationId: number, fallbackSeatLimit: number, seatLimit?: number | null) {
  const [[activeRow], [pendingRow]] = await Promise.all([
    db
      .select({ count: sql<number>`cast(count(*) as integer)` })
      .from(memberships)
      .where(and(eq(memberships.organizationId, organizationId), eq(memberships.status, 'active'))),
    db
      .select({ count: sql<number>`cast(count(*) as integer)` })
      .from(workspaceInvites)
      .where(
        and(
          eq(workspaceInvites.organizationId, organizationId),
          eq(workspaceInvites.status, 'pending'),
          gt(workspaceInvites.expiresAt, new Date()),
        ),
      ),
  ]);

  return {
    seatsUsed: activeRow?.count ?? 0,
    pendingInvites: pendingRow?.count ?? 0,
    seatLimit: seatLimit ?? fallbackSeatLimit,
  };
}

export async function listWorkspaceTeam(userId: number, organizationId: number) {
  try {
    const ctx = await getAdminOrgContext(userId, organizationId);
    if (!ctx) {
      return { forbidden: true as const };
    }

    const canManageTeam = ctx.role === 'owner' || ctx.role === 'admin';
    const defaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
    const seatQuota = await getSeatAllocation(organizationId, defaults.seatLimit, ctx.seatLimit);

    const members = await db
      .select({
        memberId: memberships.id,
        userId: users.id,
        displayName: users.displayName,
        email: users.email,
        photoUrl: users.photoUrl,
        jobTitle: users.jobTitle,
        role: memberships.role,
        workspacePersona: memberships.workspacePersona,
        status: memberships.status,
        joinedAt: memberships.createdAt,
      })
      .from(memberships)
      .innerJoin(users, eq(memberships.userId, users.id))
      .where(eq(memberships.organizationId, organizationId))
      .orderBy(memberships.id);

    const invites = canManageTeam
      ? await db
          .select({
            id: workspaceInvites.id,
            email: workspaceInvites.email,
            role: workspaceInvites.role,
            status: workspaceInvites.status,
            expiresAt: workspaceInvites.expiresAt,
            createdAt: workspaceInvites.createdAt,
            invitedByName: users.displayName,
          })
          .from(workspaceInvites)
          .leftJoin(users, eq(workspaceInvites.invitedByUserId, users.id))
          .where(
            and(
              eq(workspaceInvites.organizationId, organizationId),
              eq(workspaceInvites.status, 'pending'),
              gt(workspaceInvites.expiresAt, new Date()),
            ),
          )
          .orderBy(desc(workspaceInvites.createdAt))
      : [];

    const recentAuditLogs = canManageTeam
      ? await db
          .select({
            id: auditLogs.id,
            action: auditLogs.action,
            targetType: auditLogs.targetType,
            targetId: auditLogs.targetId,
            metadataJson: auditLogs.metadataJson,
            createdAt: auditLogs.createdAt,
            actorName: users.displayName,
          })
          .from(auditLogs)
          .leftJoin(users, eq(auditLogs.actorUserId, users.id))
          .where(eq(auditLogs.organizationId, organizationId))
          .orderBy(desc(auditLogs.createdAt))
          .limit(30)
      : [];

    return {
      forbidden: false as const,
      team: {
        organizationId: ctx.organizationId,
        organizationName: ctx.organizationName,
        accountType: ctx.accountType,
        planLabel: defaults.label,
        currentUserRole: ctx.role,
        currentUserId: userId,
        canManageTeam,
        seatQuota,
        members,
        invites,
        auditLogs: recentAuditLogs,
      },
    };
  } catch (error) {
    console.error('Failed to load workspace team:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createWorkspaceInvite(params: {
  userId: number;
  organizationId: number;
  email: string;
  role: Exclude<MembershipRole, 'owner'>;
  appOrigin: string;
  ipAddress?: string | null;
}) {
  const ctx = await getAdminOrgContext(params.userId, params.organizationId);
  if (!ctx || (ctx.role !== 'owner' && ctx.role !== 'admin')) {
    return { forbidden: true as const };
  }

  const normalizedEmail = params.email.trim().toLowerCase();
  if (!normalizedEmail.includes('@')) {
    throw new InviteValidationError('Please enter a valid work email address.', 400);
  }

  const [existingMember] = await db
    .select({ id: memberships.id })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(
      and(
        eq(memberships.organizationId, params.organizationId),
        eq(memberships.status, 'active'),
        sql`lower(${users.email}) = ${normalizedEmail}`,
      ),
    )
    .limit(1);

  if (existingMember) {
    throw new InviteValidationError('This user is already an active member of this workspace.', 409);
  }

  const defaults = PLAN_LIMITS[ctx.planTier] ?? PLAN_LIMITS.personal_free;
  const seatQuota = await getSeatAllocation(
    params.organizationId,
    defaults.seatLimit,
    ctx.seatLimit,
  );

  // Revoke previous pending invite for same email so seat allocation count doesn't double-count
  const existingPending = await db
    .select({ id: workspaceInvites.id })
    .from(workspaceInvites)
    .where(
      and(
        eq(workspaceInvites.organizationId, params.organizationId),
        eq(workspaceInvites.status, 'pending'),
        gt(workspaceInvites.expiresAt, new Date()),
        sql`lower(${workspaceInvites.email}) = ${normalizedEmail}`,
      ),
    );

  const allocatedExcludingSameEmail =
    seatQuota.seatsUsed + Math.max(0, seatQuota.pendingInvites - existingPending.length);

  if (allocatedExcludingSameEmail + 1 > seatQuota.seatLimit) {
    throw new SeatLimitExceededError(
      seatQuota.seatsUsed + seatQuota.pendingInvites,
      seatQuota.seatLimit,
    );
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashInviteToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const createdInvite = await db.transaction(async (tx) => {
    if (existingPending.length > 0) {
      await tx
        .update(workspaceInvites)
        .set({ status: 'revoked' })
        .where(
          and(
            eq(workspaceInvites.organizationId, params.organizationId),
            eq(workspaceInvites.status, 'pending'),
            sql`lower(${workspaceInvites.email}) = ${normalizedEmail}`,
          ),
        );
    }

    const [inserted] = await tx
      .insert(workspaceInvites)
      .values({
        organizationId: params.organizationId,
        invitedByUserId: params.userId,
        email: normalizedEmail,
        role: params.role,
        tokenHash,
        status: 'pending',
        expiresAt,
      })
      .returning();

    await tx.insert(auditLogs).values({
      organizationId: params.organizationId,
      actorUserId: params.userId,
      action: 'team.invite_created',
      targetType: 'workspace_invite',
      targetId: String(inserted.id),
      metadataJson: { email: normalizedEmail, role: params.role },
      ipAddress: params.ipAddress ?? null,
    });

    return inserted;
  });

  const cleanOrigin = params.appOrigin.replace(/\/+$/, '');
  const inviteUrl = `${cleanOrigin}/workplace/accept-invite?token=${encodeURIComponent(rawToken)}`;

  return {
    forbidden: false as const,
    invite: {
      id: createdInvite.id,
      email: createdInvite.email,
      role: createdInvite.role,
      status: createdInvite.status,
      expiresAt: createdInvite.expiresAt,
      createdAt: createdInvite.createdAt,
    },
    inviteUrl,
  };
}

export async function revokeWorkspaceInvite(params: {
  userId: number;
  organizationId: number;
  inviteId: number;
  ipAddress?: string | null;
}) {
  const ctx = await getAdminOrgContext(params.userId, params.organizationId);
  if (!ctx || (ctx.role !== 'owner' && ctx.role !== 'admin')) {
    return { status: 'forbidden' as const };
  }

  const [updated] = await db
    .update(workspaceInvites)
    .set({ status: 'revoked' })
    .where(
      and(
        eq(workspaceInvites.id, params.inviteId),
        eq(workspaceInvites.organizationId, params.organizationId),
        eq(workspaceInvites.status, 'pending'),
      ),
    )
    .returning();

  if (!updated) {
    return { status: 'not_found' as const };
  }

  await db.insert(auditLogs).values({
    organizationId: params.organizationId,
    actorUserId: params.userId,
    action: 'team.invite_revoked',
    targetType: 'workspace_invite',
    targetId: String(params.inviteId),
    metadataJson: { email: updated.email },
    ipAddress: params.ipAddress ?? null,
  });

  return { status: 'ok' as const };
}

export async function updateMemberRole(params: {
  userId: number;
  organizationId: number;
  memberId: number;
  newRole: Exclude<MembershipRole, 'owner'>;
  ipAddress?: string | null;
}) {
  const ctx = await getAdminOrgContext(params.userId, params.organizationId);
  if (!ctx || (ctx.role !== 'owner' && ctx.role !== 'admin')) {
    return { status: 'forbidden' as const };
  }

  const [target] = await db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.id, params.memberId),
        eq(memberships.organizationId, params.organizationId),
      ),
    )
    .limit(1);

  if (!target) {
    return { status: 'not_found' as const };
  }

  if (target.role === 'owner') {
    throw new InviteValidationError('Workspace owner role cannot be modified.', 403);
  }

  if (ctx.role === 'admin' && (target.role === 'admin' || params.newRole === 'admin')) {
    throw new InviteValidationError(
      'Only the workspace owner can assign or change Administrator roles.',
      403,
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .update(memberships)
      .set({ role: params.newRole, updatedAt: new Date() })
      .where(eq(memberships.id, target.id));

    await tx.insert(auditLogs).values({
      organizationId: params.organizationId,
      actorUserId: params.userId,
      action: 'team.member_role_updated',
      targetType: 'membership',
      targetId: String(target.id),
      metadataJson: {
        targetUserId: target.userId,
        previousRole: target.role,
        newRole: params.newRole,
      },
      ipAddress: params.ipAddress ?? null,
    });
  });

  return { status: 'ok' as const };
}

export async function removeWorkspaceMember(params: {
  userId: number;
  organizationId: number;
  memberId: number;
  ipAddress?: string | null;
}) {
  const ctx = await getAdminOrgContext(params.userId, params.organizationId);
  if (!ctx || (ctx.role !== 'owner' && ctx.role !== 'admin')) {
    return { status: 'forbidden' as const };
  }

  const [target] = await db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.id, params.memberId),
        eq(memberships.organizationId, params.organizationId),
      ),
    )
    .limit(1);

  if (!target) {
    return { status: 'not_found' as const };
  }

  if (target.role === 'owner') {
    throw new InviteValidationError('Workspace owner cannot be removed.', 403);
  }

  if (target.userId === params.userId) {
    throw new InviteValidationError('You cannot remove your own active membership here.', 400);
  }

  if (ctx.role === 'admin' && target.role === 'admin') {
    throw new InviteValidationError('Only the workspace owner can remove another Administrator.', 403);
  }

  await db.transaction(async (tx) => {
    await tx.delete(memberships).where(eq(memberships.id, target.id));

    await tx.insert(auditLogs).values({
      organizationId: params.organizationId,
      actorUserId: params.userId,
      action: 'team.member_removed',
      targetType: 'membership',
      targetId: String(target.id),
      metadataJson: { removedUserId: target.userId, removedRole: target.role },
      ipAddress: params.ipAddress ?? null,
    });
  });

  return { status: 'ok' as const };
}

export async function acceptWorkspaceInvite(params: {
  userId: number;
  email: string;
  emailVerified: boolean;
  jobTitle: string;
  rawToken: string;
  ipAddress?: string | null;
}) {
  if (!params.emailVerified) {
    throw new InviteValidationError(
      'Your account email must be verified before accepting a workspace invitation.',
      403,
    );
  }

  const tokenHash = hashInviteToken(params.rawToken.trim());
  const [row] = await db
    .select({
      inviteId: workspaceInvites.id,
      organizationId: workspaceInvites.organizationId,
      inviteEmail: workspaceInvites.email,
      role: workspaceInvites.role,
      status: workspaceInvites.status,
      expiresAt: workspaceInvites.expiresAt,
      organizationName: organizations.name,
      planTier: organizations.planTier,
      seatLimit: subscriptions.seatLimit,
    })
    .from(workspaceInvites)
    .innerJoin(organizations, eq(workspaceInvites.organizationId, organizations.id))
    .leftJoin(subscriptions, eq(organizations.id, subscriptions.organizationId))
    .where(eq(workspaceInvites.tokenHash, tokenHash))
    .limit(1);

  if (!row) {
    throw new InviteValidationError('Invitation link is invalid or could not be found.', 404);
  }

  if (row.status !== 'pending') {
    throw new InviteValidationError(
      row.status === 'accepted'
        ? 'This invitation has already been accepted.'
        : 'This invitation has been revoked.',
      409,
    );
  }

  if (row.expiresAt.getTime() <= Date.now()) {
    throw new InviteValidationError('This invitation link has expired. Ask an admin for a new invite.', 410);
  }

  const normalizedUserEmail = params.email.trim().toLowerCase();
  if (normalizedUserEmail !== row.inviteEmail.trim().toLowerCase()) {
    throw new InviteValidationError(
      `This invitation was issued for ${row.inviteEmail}. You are currently signed in as ${params.email}.`,
      403,
    );
  }

  const [existingMembership] = await db
    .select({ id: memberships.id, status: memberships.status })
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, row.organizationId),
        eq(memberships.userId, params.userId),
      ),
    )
    .limit(1);

  if (!existingMembership || existingMembership.status !== 'active') {
    const defaults = PLAN_LIMITS[row.planTier] ?? PLAN_LIMITS.personal_free;
    const seatLimit = row.seatLimit ?? defaults.seatLimit;
    const [activeSeats] = await db
      .select({ count: sql<number>`cast(count(*) as integer)` })
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, row.organizationId),
          eq(memberships.status, 'active'),
        ),
      );
    const seatsUsed = activeSeats?.count ?? 0;
    if (seatsUsed >= seatLimit) {
      throw new SeatLimitExceededError(seatsUsed, seatLimit);
    }
  }

  await db.transaction(async (tx) => {
    if (existingMembership) {
      await tx
        .update(memberships)
        .set({
          role: row.role,
          status: 'active',
          updatedAt: new Date(),
        })
        .where(eq(memberships.id, existingMembership.id));
    } else {
      await tx.insert(memberships).values({
        organizationId: row.organizationId,
        userId: params.userId,
        role: row.role,
        workspacePersona: params.jobTitle || 'Reliability Engineer',
        status: 'active',
      });
    }

    await tx
      .update(workspaceInvites)
      .set({ status: 'accepted' })
      .where(eq(workspaceInvites.id, row.inviteId));

    await tx.insert(auditLogs).values({
      organizationId: row.organizationId,
      actorUserId: params.userId,
      action: 'team.invite_accepted',
      targetType: 'workspace_invite',
      targetId: String(row.inviteId),
      metadataJson: { email: normalizedUserEmail, role: row.role },
      ipAddress: params.ipAddress ?? null,
    });
  });

  return {
    organizationId: row.organizationId,
    organizationName: row.organizationName,
    role: row.role,
  };
}
