import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Shield,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import { authFetch } from '../../lib/firebase';

type MemberRole = 'owner' | 'admin' | 'engineer' | 'operator' | 'viewer';
type AssignableRole = 'admin' | 'engineer' | 'operator' | 'viewer';

interface TeamMemberItem {
  memberId: number;
  userId: number;
  displayName: string;
  email: string;
  photoUrl: string | null;
  jobTitle: string;
  role: MemberRole;
  workspacePersona: string;
  status: string;
  joinedAt: string;
}

interface PendingInviteItem {
  id: number;
  email: string;
  role: MemberRole;
  status: string;
  expiresAt: string;
  createdAt: string;
  invitedByName: string | null;
}

interface AuditLogEntry {
  id: number;
  action: string;
  targetType: string;
  targetId: string | null;
  metadataJson: Record<string, unknown> | null;
  createdAt: string;
  actorName: string | null;
}

interface TeamPayload {
  organizationId: number;
  organizationName: string;
  accountType: 'personal' | 'enterprise';
  planLabel: string;
  currentUserRole: MemberRole;
  currentUserId: number;
  canManageTeam: boolean;
  seatQuota: {
    seatsUsed: number;
    pendingInvites: number;
    seatLimit: number;
  };
  members: TeamMemberItem[];
  invites: PendingInviteItem[];
  auditLogs: AuditLogEntry[];
}

export function WorkplaceAdminView() {
  const { activeWorkspace } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [team, setTeam] = useState<TeamPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AssignableRole>('engineer');
  const [inviting, setInviting] = useState(false);
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [busyMemberId, setBusyMemberId] = useState<number | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null);
  const [revokingInviteId, setRevokingInviteId] = useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTeam = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/team`);
      const data = (await res.json()) as { team?: TeamPayload; error?: string };
      if (!res.ok || !data.team) {
        throw new Error(data.error || 'Failed to load workspace team.');
      }
      setTeam(data.team);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace members.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  async function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !inviteEmail.trim()) return;
    setInviting(true);
    setError(null);
    setNotice(null);
    setGeneratedInviteUrl(null);
    setCopiedInvite(false);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/team/invites`, {
        method: 'POST',
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole,
        }),
      });
      const data = (await res.json()) as {
        inviteUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create invitation.');
      }
      setInviteEmail('');
      setGeneratedInviteUrl(data.inviteUrl ?? null);
      setNotice('Invitation link generated. Share it directly with your team member.');
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create invitation.');
    } finally {
      setInviting(false);
    }
  }

  async function handleCopyInvite() {
    if (!generatedInviteUrl) return;
    try {
      await navigator.clipboard.writeText(generatedInviteUrl);
      setCopiedInvite(true);
    } catch {
      setCopiedInvite(false);
    }
  }

  async function handleRevokeInvite(inviteId: number) {
    if (!orgId) return;
    setRevokingInviteId(inviteId);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/team/invites/${inviteId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to revoke invitation.');
      }
      setNotice('Pending invitation revoked.');
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revoke invitation.');
    } finally {
      setRevokingInviteId(null);
    }
  }

  async function handleRoleChange(memberId: number, newRole: AssignableRole) {
    if (!orgId) return;
    setBusyMemberId(memberId);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/team/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update member role.');
      }
      setNotice('Member role updated.');
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update member role.');
    } finally {
      setBusyMemberId(null);
    }
  }

  async function handleRemoveMember(memberId: number) {
    if (!orgId) return;
    setBusyMemberId(memberId);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/team/members/${memberId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove workspace member.');
      }
      setConfirmRemoveId(null);
      setNotice('Member removed from workspace.');
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove member.');
    } finally {
      setBusyMemberId(null);
    }
  }

  const seatsAllocated = team
    ? team.seatQuota.seatsUsed + team.seatQuota.pendingInvites
    : 0;
  const seatLimit = team?.seatQuota.seatLimit ?? 1;
  const seatsFull = seatsAllocated >= seatLimit;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="type-eyebrow text-[#1769C2]">ORGANIZATION ACCESS &amp; GOVERNANCE</p>
          <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">
            Team &amp; Enterprise Admin
          </h1>
          <p className="type-body-sm text-[#5C6B7E] mt-1">
            Manage seats, role permissions, invitation links, and security audit history for{' '}
            <span className="font-semibold text-[#101B2B]">
              {activeWorkspace?.name ?? 'this organization'}
            </span>
            .
          </p>
        </div>

        <Link
          to="/app/settings"
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#101B2B] bg-white border border-[#E3E8EF] hover:bg-slate-50 rounded-md self-start"
        >
          Usage &amp; Plan Limits
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="p-3.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-900 type-body-sm flex items-start gap-2.5"
        >
          <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {loading && !team ? (
        <div className="bg-white border border-[#E3E8EF] rounded-lg p-6 type-body-sm text-[#5C6B7E]">
          Loading organization roster and access controls...
        </div>
      ) : team ? (
        <>
          {/* Seat Quota Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4">
              <p className="type-eyebrow text-[#5C6B7E]">ACTIVE SEATS</p>
              <p className="text-xl font-bold text-[#101B2B] mt-1 tabular-nums">
                {team.seatQuota.seatsUsed} / {seatLimit}
              </p>
              <p className="type-meta text-[#5C6B7E] mt-1">{team.planLabel}</p>
            </div>
            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4">
              <p className="type-eyebrow text-[#5C6B7E]">PENDING INVITES</p>
              <p className="text-xl font-bold text-[#101B2B] mt-1 tabular-nums">
                {team.seatQuota.pendingInvites}
              </p>
              <p className="type-meta text-[#5C6B7E] mt-1">Expires automatically in 7 days</p>
            </div>
            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4">
              <p className="type-eyebrow text-[#5C6B7E]">YOUR ROLE</p>
              <p className="text-xl font-bold text-[#101B2B] mt-1 capitalize">
                {team.currentUserRole}
              </p>
              <p className="type-meta text-[#5C6B7E] mt-1">
                {team.canManageTeam
                  ? 'Full member & invite management'
                  : 'Standard workspace member'}
              </p>
            </div>
          </div>

          {/* Invite Member Panel */}
          {team.canManageTeam && (
            <section
              className="bg-white border border-[#E3E8EF] rounded-lg p-5 space-y-4"
              aria-labelledby="invite-member-heading"
            >
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
                <h2 id="invite-member-heading" className="type-card-title font-bold text-[#101B2B]">
                  Invite Team Member
                </h2>
              </div>

              {seatLimit === 1 ? (
                <div className="p-4 rounded-md bg-slate-50 border border-[#E3E8EF] type-body-sm text-[#3A4859] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <span>
                    Personal plans allow 1 seat. Upgrade to an Enterprise Medium or Large plan to
                    collaborate with engineers and operators.
                  </span>
                  <Link
                    to="/app/settings"
                    className="px-3.5 py-2 text-sm font-semibold text-white bg-[#101B2B] hover:bg-[#1769C2] rounded-md whitespace-nowrap text-center"
                  >
                    View Enterprise Plans
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleInviteSubmit(e)}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <div className="md:col-span-6">
                    <label htmlFor="invite-email" className="block type-label text-[#3A4859]">
                      Colleague Google Email
                    </label>
                    <input
                      id="invite-email"
                      type="email"
                      required
                      disabled={seatsFull || inviting}
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="engineer@company.com"
                      className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2] disabled:bg-slate-50"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label htmlFor="invite-role" className="block type-label text-[#3A4859]">
                      Organization Role
                    </label>
                    <select
                      id="invite-role"
                      disabled={seatsFull || inviting}
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as AssignableRole)}
                      className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white focus:outline-none focus:border-[#1769C2]"
                    >
                      {team.currentUserRole === 'owner' && <option value="admin">Admin</option>}
                      <option value="engineer">Engineer</option>
                      <option value="operator">Operator</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <button
                      type="submit"
                      disabled={seatsFull || inviting}
                      className="w-full px-4 py-2.5 type-button text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                    >
                      {inviting ? 'Creating Link...' : seatsFull ? 'Seat Limit Full' : 'Create Invite Link'}
                    </button>
                  </div>
                </form>
              )}

              {generatedInviteUrl && (
                <div className="p-3.5 rounded-md border border-sky-200 bg-sky-50 space-y-2">
                  <p className="type-meta font-semibold text-[#101B2B]">
                    Shareable Organization Invite Link (valid for 7 days)
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedInviteUrl}
                      aria-label="Generated workspace invite URL"
                      className="flex-1 px-3 py-2 font-mono text-xs bg-white border border-[#E3E8EF] rounded-xl text-[#3A4859]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyInvite()}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-[#1769C2] hover:bg-[#101B2B] rounded-md cursor-pointer shrink-0"
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>{copiedInvite ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Member Roster */}
          <section
            className="bg-white border border-[#E3E8EF] rounded-lg overflow-hidden"
            aria-labelledby="roster-heading"
          >
            <div className="px-5 py-4 border-b border-[#E3E8EF] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
                <h2 id="roster-heading" className="type-card-title font-bold text-[#101B2B]">
                  Organization Members ({team.members.length})
                </h2>
              </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="divide-y divide-[#E3E8EF] md:hidden">
              {team.members.map((member) => {
                const isSelf = member.userId === team.currentUserId;
                const canEdit =
                  team.canManageTeam &&
                  member.role !== 'owner' &&
                  (team.currentUserRole === 'owner' || member.role !== 'admin');

                return (
                  <div key={member.memberId} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#101B2B] truncate">
                          {member.displayName} {isSelf ? '(You)' : ''}
                        </p>
                        <p className="type-meta text-[#5C6B7E] truncate">{member.email}</p>
                        <p className="type-meta text-[#5C6B7E] mt-0.5">{member.workspacePersona}</p>
                      </div>
                      <span className="font-mono text-xs uppercase text-[#1769C2] shrink-0">
                        {member.role}
                      </span>
                    </div>

                    {canEdit && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <select
                          aria-label={`Change role for ${member.displayName}`}
                          disabled={busyMemberId === member.memberId}
                          value={member.role}
                          onChange={(e) =>
                            void handleRoleChange(member.memberId, e.target.value as AssignableRole)
                          }
                          className="px-2.5 py-1.5 text-sm border border-[#E3E8EF] rounded-md bg-white"
                        >
                          {team.currentUserRole === 'owner' && <option value="admin">Admin</option>}
                          <option value="engineer">Engineer</option>
                          <option value="operator">Operator</option>
                          <option value="viewer">Viewer</option>
                        </select>

                        {!isSelf &&
                          (confirmRemoveId === member.memberId ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyMemberId === member.memberId}
                                onClick={() => void handleRemoveMember(member.memberId)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                              >
                                Confirm Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="px-2.5 py-1.5 text-xs font-medium text-[#5C6B7E] bg-slate-100 rounded-md cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(member.memberId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E8EF] bg-slate-50 font-mono text-xs uppercase text-[#5C6B7E]">
                    <th className="py-3 px-4 font-medium">Member</th>
                    <th className="py-3 px-4 font-medium">Persona</th>
                    <th className="py-3 px-4 font-medium">Role</th>
                    <th className="py-3 px-4 font-medium">Joined</th>
                    {team.canManageTeam && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8EF] text-sm">
                  {team.members.map((member) => {
                    const isSelf = member.userId === team.currentUserId;
                    const canEdit =
                      team.canManageTeam &&
                      member.role !== 'owner' &&
                      (team.currentUserRole === 'owner' || member.role !== 'admin');

                    return (
                      <tr key={member.memberId}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#101B2B]">
                            {member.displayName} {isSelf ? '(You)' : ''}
                          </p>
                          <p className="type-meta text-[#5C6B7E]">{member.email}</p>
                        </td>
                        <td className="py-3 px-4 text-[#3A4859]">{member.workspacePersona}</td>
                        <td className="py-3 px-4">
                          {canEdit ? (
                            <select
                              aria-label={`Role for ${member.displayName}`}
                              disabled={busyMemberId === member.memberId}
                              value={member.role}
                              onChange={(e) =>
                                void handleRoleChange(
                                  member.memberId,
                                  e.target.value as AssignableRole,
                                )
                              }
                              className="px-2.5 py-1.5 text-sm border border-[#E3E8EF] rounded-md bg-white"
                            >
                              {team.currentUserRole === 'owner' && (
                                <option value="admin">Admin</option>
                              )}
                              <option value="engineer">Engineer</option>
                              <option value="operator">Operator</option>
                              <option value="viewer">Viewer</option>
                            </select>
                          ) : (
                            <span className="font-mono text-xs uppercase text-[#1769C2]">
                              {member.role}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#5C6B7E] tabular-nums">
                          {new Date(member.joinedAt).toLocaleDateString()}
                        </td>
                        {team.canManageTeam && (
                          <td className="py-3 px-4 text-right">
                            {canEdit && !isSelf ? (
                              confirmRemoveId === member.memberId ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={busyMemberId === member.memberId}
                                    onClick={() => void handleRemoveMember(member.memberId)}
                                    className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmRemoveId(null)}
                                    className="px-2.5 py-1 text-xs font-medium text-[#5C6B7E] bg-slate-100 rounded-md cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(member.memberId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-md cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Remove</span>
                                </button>
                              )
                            ) : (
                              <span className="type-meta text-slate-400">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Pending Invitations & Audit Log (Admin/Owner Only) */}
          {team.canManageTeam && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section
                className="bg-white border border-[#E3E8EF] rounded-lg p-5 space-y-4"
                aria-labelledby="pending-invites-heading"
              >
                <h2 id="pending-invites-heading" className="type-card-title font-bold text-[#101B2B]">
                  Pending Invitations ({team.invites.length})
                </h2>

                {team.invites.length === 0 ? (
                  <p className="type-body-sm text-[#5C6B7E]">
                    No active pending invitations for this workspace.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E3E8EF]">
                    {team.invites.map((invite) => (
                      <div
                        key={invite.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                      >
                        <div>
                          <p className="font-medium text-[#101B2B]">{invite.email}</p>
                          <p className="type-meta text-[#5C6B7E]">
                            Role: <span className="capitalize">{invite.role}</span> · Expires{' '}
                            {new Date(invite.expiresAt).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={revokingInviteId === invite.id}
                          onClick={() => void handleRevokeInvite(invite.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-md cursor-pointer self-start"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{revokingInviteId === invite.id ? 'Revoking...' : 'Revoke'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section
                className="bg-white border border-[#E3E8EF] rounded-lg p-5 space-y-4"
                aria-labelledby="audit-trail-heading"
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
                  <h2 id="audit-trail-heading" className="type-card-title font-bold text-[#101B2B]">
                    Governance &amp; Security Audit Log
                  </h2>
                </div>

                {team.auditLogs.length === 0 ? (
                  <p className="type-body-sm text-[#5C6B7E]">No recorded governance events yet.</p>
                ) : (
                  <div className="divide-y divide-[#E3E8EF] max-h-80 overflow-y-auto pr-1">
                    {team.auditLogs.map((log) => (
                      <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-[#101B2B] truncate">{log.action}</p>
                          <p className="type-meta text-[#5C6B7E]">
                            By {log.actorName || 'System'} · {log.targetType}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
