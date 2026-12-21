import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Check,
  CreditCard,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useWorkplaceAuth, type PlanTier } from '../../contexts/WorkplaceAuthContext';
import { authFetch } from '../../lib/firebase';

interface PlanCatalogItem {
  tier: PlanTier;
  label: string;
  accountType: 'personal' | 'enterprise';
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

interface BillingOverview {
  organizationId: number;
  organizationName: string;
  accountType: 'personal' | 'enterprise';
  planTier: PlanTier;
  planLabel: string;
  subscriptionStatus: string;
  role: string;
  canManageBilling: boolean;
  isPlatformAdmin: boolean;
  stripeConfigured: boolean;
  hasStripeSubscription: boolean;
  currentPeriodEnd: string | null;
  limits: {
    monthlyMessageLimit: number;
    documentLimit: number;
    storageMbLimit: number;
    seatLimit: number;
  };
  usage: {
    billingMonth: string;
    messagesUsed: number;
    tokensUsed: number;
    documentsUsed: number;
    storageBytesUsed: number;
    seatsUsed: number;
  };
  plans: PlanCatalogItem[];
}

function MeterBar({ used, limit }: { used: number; limit: number }) {
  const ratio = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const barColor =
    ratio >= 95 ? 'bg-red-600' : ratio >= 80 ? 'bg-amber-500' : 'bg-[#1769C2]';
  return (
    <div className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden">
      <div className={`h-full ${barColor} transition-all`} style={{ width: `${ratio}%` }} />
    </div>
  );
}

export function WorkplaceBillingView() {
  const { activeWorkspace, refreshProfile } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;
  const [searchParams, setSearchParams] = useSearchParams();

  const [overview, setOverview] = useState<BillingOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyTier, setBusyTier] = useState<PlanTier | null>(null);
  const [adminTier, setAdminTier] = useState<PlanTier>('enterprise_medium');
  const [adminAssigning, setAdminAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const checkoutParam = searchParams.get('checkout');

  const loadBilling = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/billing`);
      const data = (await res.json()) as { billing?: BillingOverview; error?: string };
      if (!res.ok || !data.billing) {
        throw new Error(data.error || 'Failed to load billing details.');
      }
      setOverview(data.billing);
      setAdminTier(data.billing.planTier);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load usage and billing.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    void loadBilling();
  }, [loadBilling]);

  useEffect(() => {
    if (checkoutParam === 'success') {
      setNotice(
        'Checkout completed. Your workspace plan limits update automatically as payment confirmation arrives.',
      );
      void refreshProfile();
      void loadBilling();
      setSearchParams({}, { replace: true });
    } else if (checkoutParam === 'cancelled') {
      setNotice('Stripe Checkout was cancelled. Your workspace plan remains unchanged.');
      setSearchParams({}, { replace: true });
    }
  }, [checkoutParam, loadBilling, refreshProfile, setSearchParams]);

  async function handlePlanAction(targetTier: PlanTier) {
    if (!orgId) return;
    setBusyTier(targetTier);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/billing/checkout`, {
        method: 'POST',
        body: JSON.stringify({ planTier: targetTier }),
      });
      const data = (await res.json()) as {
        mode?: 'checkout' | 'switched';
        checkoutUrl?: string;
        overview?: BillingOverview;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to process plan request.');
      }
      if (data.mode === 'checkout' && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      if (data.overview) {
        setOverview(data.overview);
      } else {
        await loadBilling();
      }
      await refreshProfile();
      setNotice('Organization plan updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change workspace plan.');
    } finally {
      setBusyTier(null);
    }
  }

  async function handleAdminAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId) return;
    setAdminAssigning(true);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/billing/admin-assign`, {
        method: 'POST',
        body: JSON.stringify({ planTier: adminTier }),
      });
      const data = (await res.json()) as {
        billing?: BillingOverview;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to assign plan tier.');
      }
      if (data.billing) {
        setOverview(data.billing);
      } else {
        await loadBilling();
      }
      await refreshProfile();
      setNotice(`Platform Admin assigned ${adminTier.replace('_', ' ')} tier to this workspace.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign plan tier.');
    } finally {
      setAdminAssigning(false);
    }
  }

  const personalPlans = overview?.plans.filter((p) => p.accountType === 'personal') ?? [];
  const enterprisePlans = overview?.plans.filter((p) => p.accountType === 'enterprise') ?? [];
  const storageUsedMb = overview
    ? (overview.usage.storageBytesUsed / (1024 * 1024)).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="type-eyebrow text-[#1769C2]">SAAS METERING &amp; SUBSCRIPTION</p>
          <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">
            Usage &amp; Billing
          </h1>
          <p className="type-body-sm text-[#5C6B7E] mt-1">
            Monitor monthly AI Assistant usage, document storage, and team seat capacity for{' '}
            <span className="font-semibold text-[#101B2B]">
              {activeWorkspace?.name ?? 'this organization'}
            </span>
            .
          </p>
        </div>

        <Link
          to="/app/people"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#101B2B] bg-white border border-[#E3E8EF] hover:bg-slate-50 rounded-md self-start"
        >
          <span>Manage Team Seats</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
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

      {loading && !overview ? (
        <div className="bg-white border border-[#E3E8EF] rounded-lg p-6 type-body-sm text-[#5C6B7E]">
          Loading workspace usage and subscription plan...
        </div>
      ) : overview ? (
        <>
          {/* Current Plan Banner */}
          <div className="bg-white border border-[#E3E8EF] rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <p className="type-eyebrow text-[#1769C2]">ACTIVE PLAN</p>
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="type-card-title font-bold text-[#101B2B]">{overview.planLabel}</h2>
                <span className="font-mono text-xs uppercase text-[#5C6B7E]">
                  STATUS: {overview.subscriptionStatus}
                </span>
                <span className="font-mono text-xs uppercase text-[#5C6B7E]">
                  · CYCLE {overview.usage.billingMonth}
                </span>
              </div>
              <p className="type-meta text-[#5C6B7E]">
                Your role: <span className="font-medium text-slate-800">{overview.role}</span>
                {overview.currentPeriodEnd
                  ? ` · Current period ends ${new Date(overview.currentPeriodEnd).toLocaleDateString()}`
                  : ' · No recurring billing required'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#5C6B7E]">
              <CreditCard className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
              <span>
                {overview.stripeConfigured
                  ? 'Stripe Checkout Active'
                  : 'Stripe Checkout awaiting STRIPE_SECRET_KEY in Secrets'}
              </span>
            </div>
          </div>

          {/* Real-Time Usage Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4 space-y-2.5">
              <p className="type-eyebrow text-[#5C6B7E]">AI MESSAGES (MONTHLY)</p>
              <p className="text-xl font-bold text-[#101B2B] tabular-nums">
                {overview.usage.messagesUsed.toLocaleString()} /{' '}
                {overview.limits.monthlyMessageLimit.toLocaleString()}
              </p>
              <MeterBar
                used={overview.usage.messagesUsed}
                limit={overview.limits.monthlyMessageLimit}
              />
              <p className="type-meta text-[#5C6B7E] tabular-nums">
                {overview.usage.tokensUsed.toLocaleString()} tokens consumed this month
              </p>
            </div>

            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4 space-y-2.5">
              <p className="type-eyebrow text-[#5C6B7E]">INDEXED DOCUMENTS</p>
              <p className="text-xl font-bold text-[#101B2B] tabular-nums">
                {overview.usage.documentsUsed.toLocaleString()} /{' '}
                {overview.limits.documentLimit.toLocaleString()}
              </p>
              <MeterBar
                used={overview.usage.documentsUsed}
                limit={overview.limits.documentLimit}
              />
              <p className="type-meta text-[#5C6B7E]">PDF, DOCX, TXT, MD, CSV &amp; Notes</p>
            </div>

            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4 space-y-2.5">
              <p className="type-eyebrow text-[#5C6B7E]">DOCUMENT STORAGE</p>
              <p className="text-xl font-bold text-[#101B2B] tabular-nums">
                {storageUsedMb} MB / {overview.limits.storageMbLimit.toLocaleString()} MB
              </p>
              <MeterBar
                used={Math.ceil(overview.usage.storageBytesUsed / (1024 * 1024))}
                limit={overview.limits.storageMbLimit}
              />
              <p className="type-meta text-[#5C6B7E]">Vector chunks stored in PostgreSQL</p>
            </div>

            <div className="bg-white border border-[#E3E8EF] rounded-lg p-4 space-y-2.5">
              <p className="type-eyebrow text-[#5C6B7E]">WORKSPACE SEATS</p>
              <p className="text-xl font-bold text-[#101B2B] tabular-nums">
                {overview.usage.seatsUsed} / {overview.limits.seatLimit}
              </p>
              <MeterBar used={overview.usage.seatsUsed} limit={overview.limits.seatLimit} />
              <p className="type-meta text-[#5C6B7E]">
                {overview.limits.seatLimit === 1
                  ? 'Single-user personal seat'
                  : 'Team RBAC seats enabled'}
              </p>
            </div>
          </div>

          {/* Platform Admin Provisioning Control */}
          {overview.isPlatformAdmin && (
            <div className="bg-slate-900 text-white rounded-lg p-5 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
                    PLATFORM ADMIN TIER OVERRIDE
                  </p>
                  <p className="type-body-sm text-slate-200 mt-1">
                    Assign any Personal or Enterprise tier directly to this workspace for
                    customer provisioning or internal verification directly inside NUSA.
                  </p>
                </div>
              </div>

              <form
                onSubmit={(e) => void handleAdminAssign(e)}
                className="flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <label htmlFor="admin-tier-select" className="sr-only">
                  Select Plan Tier
                </label>
                <select
                  id="admin-tier-select"
                  value={adminTier}
                  onChange={(e) => setAdminTier(e.target.value as PlanTier)}
                  className="px-3 py-2 text-sm bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:border-sky-400"
                >
                  {overview.plans.map((p) => (
                    <option key={p.tier} value={p.tier}>
                      {p.label} ({p.billingCycleLabel})
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={adminAssigning}
                  className="px-4 py-2 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {adminAssigning ? 'Applying Tier...' : 'Apply Plan Tier'}
                </button>
              </form>
            </div>
          )}

          {/* Plan Tiers: Personal */}
          <section className="space-y-3" aria-labelledby="personal-plans-heading">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
              <h2 id="personal-plans-heading" className="type-card-title font-bold text-[#101B2B]">
                Personal Plans
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalPlans.map((plan) => {
                const isCurrent = overview.planTier === plan.tier;
                const isBusy = busyTier === plan.tier;
                const disableAction =
                  isCurrent ||
                  isBusy ||
                  !overview.canManageBilling ||
                  (plan.monthlyPriceUsd > 0 && !overview.stripeConfigured);

                return (
                  <div
                    key={plan.tier}
                    className={`bg-white rounded-lg p-5 border flex flex-col justify-between gap-5 ${
                      isCurrent ? 'border-[#1769C2] ring-1 ring-[#1769C2]' : 'border-[#E3E8EF]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="type-card-title font-bold text-[#101B2B]">{plan.label}</h3>
                        <span className="font-mono text-sm font-semibold text-[#1769C2] tabular-nums">
                          {plan.billingCycleLabel}
                        </span>
                      </div>
                      <p className="type-body-sm text-[#5C6B7E]">{plan.description}</p>
                      <ul className="space-y-1.5 pt-1">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 type-meta text-[#3A4859]">
                            <Check
                              className="w-3.5 h-3.5 text-[#1769C2] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={disableAction}
                      onClick={() => void handlePlanAction(plan.tier)}
                      className={`w-full px-4 py-2.5 type-button rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        isCurrent
                          ? 'bg-slate-100 text-[#5C6B7E]'
                          : 'bg-[#101B2B] text-white hover:bg-[#1769C2] disabled:opacity-50'
                      }`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : isBusy
                          ? 'Processing...'
                          : !overview.canManageBilling
                            ? 'Owner or Admin Required'
                            : plan.monthlyPriceUsd === 0
                              ? 'Switch to Personal Free'
                              : overview.stripeConfigured
                                ? `Upgrade to ${plan.label}`
                                : 'Requires Stripe Key'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Plan Tiers: Enterprise */}
          <section className="space-y-3" aria-labelledby="enterprise-plans-heading">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
              <h2 id="enterprise-plans-heading" className="type-card-title font-bold text-[#101B2B]">
                Enterprise Plans
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enterprisePlans.map((plan) => {
                const isCurrent = overview.planTier === plan.tier;
                const isBusy = busyTier === plan.tier;
                const disableAction =
                  isCurrent ||
                  isBusy ||
                  !overview.canManageBilling ||
                  !overview.stripeConfigured;

                return (
                  <div
                    key={plan.tier}
                    className={`bg-white rounded-lg p-5 border flex flex-col justify-between gap-5 ${
                      isCurrent ? 'border-[#1769C2] ring-1 ring-[#1769C2]' : 'border-[#E3E8EF]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="type-card-title font-bold text-[#101B2B]">{plan.label}</h3>
                        <span className="font-mono text-sm font-semibold text-[#1769C2] tabular-nums">
                          {plan.billingCycleLabel}
                        </span>
                      </div>
                      <p className="type-body-sm text-[#5C6B7E]">{plan.description}</p>
                      <ul className="space-y-1.5 pt-1">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 type-meta text-[#3A4859]">
                            <Check
                              className="w-3.5 h-3.5 text-[#1769C2] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={disableAction}
                      onClick={() => void handlePlanAction(plan.tier)}
                      className={`w-full px-4 py-2.5 type-button rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        isCurrent
                          ? 'bg-slate-100 text-[#5C6B7E]'
                          : 'bg-[#101B2B] text-white hover:bg-[#1769C2] disabled:opacity-50'
                      }`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : isBusy
                          ? 'Opening Checkout...'
                          : !overview.canManageBilling
                            ? 'Owner or Admin Required'
                            : overview.stripeConfigured
                              ? `Upgrade to ${plan.label}`
                              : 'Requires Stripe Key'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
