import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import { authFetch } from '../../lib/firebase';

export function WorkplaceAcceptInviteView() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, selectWorkspace, refreshProfile } = useWorkplaceAuth();

  const token = searchParams.get('token')?.trim() ?? '';
  const [status, setStatus] = useState<'idle' | 'submitting' | 'accepted' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');
  const [joinedWorkspaceName, setJoinedWorkspaceName] = useState<string>('');
  const attemptedRef = useRef(false);

  const acceptInvite = useCallback(async () => {
    if (!token) return;
    setStatus('submitting');
    setMessage('');
    try {
      const res = await authFetch('/api/invites/accept', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      const data = (await res.json()) as {
        accepted?: {
          organizationId: number;
          organizationName: string;
          role: string;
        };
        error?: string;
      };
      if (!res.ok || !data.accepted) {
        throw new Error(data.error || 'Could not accept workspace invitation.');
      }

      await refreshProfile();
      selectWorkspace(data.accepted.organizationId);
      setJoinedWorkspaceName(data.accepted.organizationName);
      setMessage(`You have joined ${data.accepted.organizationName} as ${data.accepted.role}.`);
      setStatus('accepted');
      setTimeout(() => {
        navigate('/app', { replace: true });
      }, 1200);
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Invitation acceptance failed.');
    }
  }, [navigate, refreshProfile, selectWorkspace, token]);

  useEffect(() => {
    if (token && user && !attemptedRef.current) {
      attemptedRef.current = true;
      void acceptInvite();
    }
  }, [acceptInvite, token, user]);

  return (
    <div className="max-w-lg mx-auto py-8">
      <div className="bg-white border border-[#E3E8EF] rounded-lg p-6 space-y-5">
        <div>
          <p className="type-eyebrow text-[#1769C2]">ORGANIZATION INVITATION</p>
          <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">
            Join NUSA Organization
          </h1>
        </div>

        {!token ? (
          <div className="space-y-4">
            <p className="type-body-sm text-[#5C6B7E]">
              No invitation token was found in this link. Ask your organization administrator to send
              you a fresh invitation URL.
            </p>
            <Link
              to="/app"
              className="inline-flex px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] rounded-md"
            >
              Go to Dashboard
            </Link>
          </div>
        ) : status === 'submitting' || status === 'idle' ? (
          <div className="space-y-3">
            <p className="type-body-sm text-[#5C6B7E]">
              Verifying your organization invitation for{' '}
              <span className="font-semibold text-[#101B2B]">{user?.email}</span>...
            </p>
          </div>
        ) : status === 'accepted' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-900 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">{joinedWorkspaceName || 'Invitation Accepted'}</p>
                <p className="type-body-sm">{message}</p>
              </div>
            </div>
            <Link
              to="/app"
              className="inline-flex px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] rounded-md"
            >
              Open NUSA
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              role="alert"
              className="p-4 rounded-md border border-red-200 bg-red-50 text-red-900 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="type-body-sm">{message}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void acceptInvite()}
                className="px-4 py-2.5 type-button text-white bg-[#101B2B] hover:bg-[#1769C2] rounded-md cursor-pointer"
              >
                Retry Invitation
              </button>
              <Link
                to="/workplace"
                className="px-4 py-2.5 type-button text-[#3A4859] bg-slate-100 hover:bg-slate-200 rounded-md"
              >
                Return to Overview
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
