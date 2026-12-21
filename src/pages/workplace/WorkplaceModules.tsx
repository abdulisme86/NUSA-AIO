import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import {
  CONCEPTUAL_AGENT_ROLES,
  DEMO_AGENT_ACTIVITIES,
  DEMO_KNOWLEDGE_DOCS,
  WORKPLACE_DEMO_ASSETS,
  type AgentActivityItem,
  type DemoAssetItem,
} from '../../data/workplaceMock';
import { authFetch } from '../../lib/firebase';

const ANALYSIS_STAGES = [
  { step: '01', name: 'Understand', description: 'Clarify objectives, policies, and context.' },
  { step: '02', name: 'Connect', description: 'Gather authorized records and references.' },
  { step: '03', name: 'Analyze', description: 'Synthesize risks, patterns, and options.' },
  { step: '04', name: 'Decide', description: 'Present recommendations for human review.' },
  { step: '05', name: 'Execute', description: 'Coordinate approved tasks and updates.' },
  { step: '06', name: 'Learn', description: 'Document outcomes for future decisions.' },
];

export function WorkplaceIntelligenceView() {
  const [activities, setActivities] = useState<AgentActivityItem[]>(DEMO_AGENT_ACTIVITIES);

  function updateReview(id: string, nextStatus: AgentActivityItem['humanReview']) {
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, humanReview: nextStatus } : a))
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-eyebrow text-[#1769C2]">AI OPERATIONS · HUMAN APPROVAL REQUIRED</p>
        <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">
          AI Operations &amp; Assistant Activity
        </h1>
        <p className="type-body text-[#5C6B7E] mt-1 max-w-3xl">
          Structured analysis process paired with a role-scoped AI assistant coordination view under human supervision.
        </p>
      </div>

      {/* Analysis Stages Bar */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-5">
        <p className="text-sm font-semibold text-[#3A4859] mb-3">NUSA Structured Analysis Process</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ANALYSIS_STAGES.map((stage) => (
            <div key={stage.step} className="p-3 bg-slate-50 border border-[#E3E8EF] rounded">
              <p className="font-mono text-xs text-[#1769C2]">{stage.step}</p>
              <p className="font-display text-sm font-semibold text-[#101B2B] mt-0.5">{stage.name}</p>
              <p className="type-meta text-[#5C6B7E] mt-1">{stage.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 10 Conceptual Agent Roles */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#101B2B]">
            Planned Specialized Agent Roles (Architecture Concept)
          </h2>
          <span className="font-mono text-xs text-[#5C6B7E]">10 Governance-Scoped Roles</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CONCEPTUAL_AGENT_ROLES.map((role) => (
            <div key={role} className="px-3 py-2 bg-slate-50 border border-[#E3E8EF] rounded text-sm font-medium text-slate-800">
              {role}
            </div>
          ))}
        </div>
      </div>

      {/* Agent Activity Table */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3E8EF]">
          <h2 className="font-display text-base font-semibold text-[#101B2B]">
            Conceptual Agent Activity &amp; Human Review Queue (Demo)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E3E8EF] text-[#5C6B7E]">
                <th className="py-3 px-4 font-semibold">Agent Role</th>
                <th className="py-3 px-4 font-semibold">Assigned Task</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Evidence</th>
                <th className="py-3 px-4 font-semibold">Findings</th>
                <th className="py-3 px-4 font-semibold">Human Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8EF]">
              {activities.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60 align-top">
                  <td className="py-3.5 px-4 font-semibold text-[#101B2B] whitespace-nowrap">
                    {item.role}
                  </td>
                  <td className="py-3.5 px-4 text-[#3A4859] min-w-[200px]">{item.task}</td>
                  <td className="py-3.5 px-4 text-[#1769C2] whitespace-nowrap">{item.status}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#5C6B7E] min-w-[160px]">
                    {item.evidence}
                  </td>
                  <td className="py-3.5 px-4 text-[#3A4859] min-w-[220px]">{item.finding}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1.5">
                    <p
                      className={`font-medium ${
                        item.humanReview === 'Approved (Demo)'
                          ? 'text-emerald-700'
                          : item.humanReview === 'Review Requested'
                            ? 'text-amber-700'
                            : 'text-[#3A4859]'
                      }`}
                    >
                      {item.humanReview}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateReview(item.id, 'Approved (Demo)')}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateReview(item.id, 'Review Requested')}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-amber-50 hover:text-amber-800 rounded cursor-pointer"
                      >
                        Flag
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface OrgKnowledgeDoc {
  id: number;
  title: string;
  discipline: string;
  summary: string;
  chunkCount: number;
  uploadedByUserId: number | null;
  uploadedByName: string | null;
  createdAt: string;
}

export function WorkplaceKnowledgeView() {
  const { activeWorkspace, user } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [search, setSearch] = useState('');
  const [docs, setDocs] = useState<OrgKnowledgeDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState('Reliability Engineering');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadKnowledgeDocs = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/documents?visibility=organization`);
      const data = (await res.json()) as { documents?: OrgKnowledgeDoc[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to load knowledge center.');
      setDocs(data.documents ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load knowledge center.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    void loadKnowledgeDocs();
  }, [loadKnowledgeDocs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.discipline.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q),
    );
  }, [docs, search]);

  async function addKnowledgeEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !title.trim() || !content.trim() || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/documents/note`, {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          discipline,
          visibility: 'organization',
          content: content.trim(),
        }),
      });
      const data = (await res.json()) as { document?: OrgKnowledgeDoc; error?: string };
      if (!res.ok || !data.document) {
        throw new Error(data.error || 'Could not save knowledge entry.');
      }
      setTitle('');
      setContent('');
      setNotice(`Published "${data.document.title}" to Organization Knowledge & AI RAG index.`);
      await loadKnowledgeDocs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save knowledge entry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(docId: number) {
    if (!orgId) return;
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/documents/${docId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to delete entry.');
      setDocs((prev) => prev.filter((d) => d.id !== docId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete knowledge entry.');
    }
  }

  const canAdminDelete =
    activeWorkspace?.role === 'owner' || activeWorkspace?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="type-eyebrow text-[#1769C2]">ORGANIZATION KNOWLEDGE · SHARED RAG LIBRARY</p>
          <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">Knowledge Center</h1>
          <p className="type-body text-[#5C6B7E] mt-1">
            Centralized policies, operating procedures, and reference notes indexed for {activeWorkspace?.name}.
          </p>
        </div>
        <Link
          to="/app/documents"
          className="inline-flex items-center justify-center px-4 py-2.5 type-button text-[#101B2B] bg-white border border-slate-300 hover:border-[#101B2B] rounded-md whitespace-nowrap"
        >
          Upload PDF / DOCX Files →
        </Link>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 type-body-sm">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter organization knowledge..."
              aria-label="Filter knowledge center"
              className="w-full pl-9 pr-3 py-2 text-base sm:text-[0.9375rem] bg-white border border-[#E3E8EF] rounded-xl focus:outline-none focus:border-[#1769C2]"
            />
          </div>

          <div className="bg-white border border-[#E3E8EF] rounded-xl divide-y divide-[#E3E8EF]">
            {loading ? (
              <p className="p-5 type-body text-[#5C6B7E]">Loading organization knowledge...</p>
            ) : filtered.length === 0 ? (
              <div className="p-5 space-y-4">
                <p className="type-body-sm text-[#5C6B7E]">
                  No custom organization standards published yet. Reference baselines below show typical entries—publish your own SOP or upload files to index them for NUSA AI Assistants.
                </p>
                <div className="divide-y divide-[#F0F3F7] border-t border-[#F0F3F7]">
                  {DEMO_KNOWLEDGE_DOCS.map((doc) => (
                    <div key={doc.id} className="py-3.5 space-y-1">
                      <p className="font-mono text-xs text-[#5C6B7E]">
                        {doc.id} · {doc.discipline} · Reference Sample
                      </p>
                      <h2 className="font-display text-base font-semibold text-[#101B2B]">{doc.title}</h2>
                      <p className="type-body-sm text-[#5C6B7E]">{doc.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              filtered.map((doc) => {
                const canDelete = doc.uploadedByUserId === user?.id || canAdminDelete;
                return (
                  <div key={doc.id} className="p-5 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-mono text-xs text-[#1769C2]">
                        DOC-{doc.id} · {doc.discipline} · {doc.chunkCount} chunks · {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(doc.id)}
                          aria-label={`Delete ${doc.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#101B2B]">{doc.title}</h2>
                    <p className="type-body-sm text-[#5C6B7E]">{doc.summary}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <form onSubmit={(e) => void addKnowledgeEntry(e)} className="lg:col-span-4 bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#101B2B]">Publish Knowledge Standard</h2>
          <div>
            <label htmlFor="doc-title" className="block type-label text-[#3A4859]">
              Document Title
            </label>
            <input
              id="doc-title"
              type="text"
              required
              minLength={2}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Compressor Alignment Procedure"
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>
          <div>
            <label htmlFor="doc-disc" className="block type-label text-[#3A4859]">
              Discipline
            </label>
            <select
              id="doc-disc"
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value)}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white"
            >
              <option value="Reliability Engineering">Reliability Engineering</option>
              <option value="Process Engineering">Process Engineering</option>
              <option value="Industrial Operations">Industrial Operations</option>
              <option value="Data & Integration">Data &amp; Integration</option>
            </select>
          </div>
          <div>
            <label htmlFor="doc-content" className="block type-label text-[#3A4859]">
              Standard / Procedure Details
            </label>
            <textarea
              id="doc-content"
              required
              minLength={15}
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Document thresholds, inspection steps, OEM tolerances, or safety rules..."
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] disabled:opacity-50 rounded-md cursor-pointer"
          >
            {saving ? 'Indexing & Saving...' : 'Publish & Index Standard'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function WorkplaceEngineeringView() {
  const [flowM3H, setFlowM3H] = useState(240);
  const [headM, setHeadM] = useState(48);
  const [efficiencyPct, setEfficiencyPct] = useState(76);

  // Hydraulic power formula P(kW) = (rho * g * Q(m3/s) * H) / (1000 * eta)
  const hydraulicKw = (1000 * 9.81 * (flowM3H / 3600) * headM) / 1000;
  const shaftKw = hydraulicKw / Math.max(0.1, efficiencyPct / 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">
          Engineering Applications (Prototype Workbench)
        </h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Interactive hydraulic duty verification tool paired with engineering design envelope checks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#101B2B]">
            Centrifugal Pump Hydraulic Duty Check (P-101A)
          </h2>
          <div className="space-y-3">
            <div>
              <label htmlFor="flow-input" className="block type-label text-[#3A4859]">
                Volumetric Flow Rate (m3/h)
              </label>
              <input
                id="flow-input"
                type="number"
                min={1}
                max={5000}
                value={flowM3H}
                onChange={(e) => setFlowM3H(Number(e.target.value) || 0)}
                className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] font-mono border border-[#E3E8EF] rounded-md"
              />
            </div>
            <div>
              <label htmlFor="head-input" className="block type-label text-[#3A4859]">
                Total Dynamic Head (m)
              </label>
              <input
                id="head-input"
                type="number"
                min={1}
                max={1000}
                value={headM}
                onChange={(e) => setHeadM(Number(e.target.value) || 0)}
                className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] font-mono border border-[#E3E8EF] rounded-md"
              />
            </div>
            <div>
              <label htmlFor="eff-input" className="block type-label text-[#3A4859]">
                Pump Efficiency (%)
              </label>
              <input
                id="eff-input"
                type="number"
                min={10}
                max={95}
                value={efficiencyPct}
                onChange={(e) => setEfficiencyPct(Number(e.target.value) || 10)}
                className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] font-mono border border-[#E3E8EF] rounded-md"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#101B2B]">Calculated Output</h2>
          <div className="grid grid-cols-2 gap-4 border-b border-[#E3E8EF] pb-4">
            <div>
              <p className="type-meta text-[#5C6B7E]">Hydraulic Power</p>
              <p className="font-mono text-2xl font-bold text-[#101B2B] tabular-nums">
                {hydraulicKw.toFixed(2)} kW
              </p>
            </div>
            <div>
              <p className="type-meta text-[#5C6B7E]">Estimated Shaft Power</p>
              <p className="font-mono text-2xl font-bold text-[#1769C2] tabular-nums">
                {shaftKw.toFixed(2)} kW
              </p>
            </div>
          </div>
          <p className="type-body-sm text-[#5C6B7E]">
            Calculated for standard water density (1000 kg/m3). Compare estimated shaft power against motor nameplate rating (55.0 kW demo baseline) before approving duty adjustments.
          </p>
        </div>
      </div>
    </div>
  );
}

export function WorkplaceAssetsView() {
  const [assets, setAssets] = useState<DemoAssetItem[]>(WORKPLACE_DEMO_ASSETS);
  const [filter, setFilter] = useState<'All' | DemoAssetItem['condition']>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(WORKPLACE_DEMO_ASSETS[2].tag);

  const filtered = useMemo(
    () => (filter === 'All' ? assets : assets.filter((a) => a.condition === filter)),
    [assets, filter]
  );

  const selectedAsset = assets.find((a) => a.tag === selectedTag) ?? assets[0];

  function markInspected(tag: string) {
    setAssets((prev) =>
      prev.map((a) =>
        a.tag === tag ? { ...a, condition: 'Nominal', lastInspection: 'Demo Log · Just now' } : a
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-subsection-title font-bold text-[#101B2B]">Asset Management (Demo)</h1>
          <p className="type-body text-[#5C6B7E] mt-1">
            Plant equipment hierarchy, criticality ratings, and condition inspection triage.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-md">
          {(['All', 'Nominal', 'Watch', 'Review Required'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-sm font-medium rounded cursor-pointer ${
                filter === status ? 'bg-white text-[#101B2B] shadow-xs' : 'text-[#5C6B7E]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-[#E3E8EF] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E3E8EF] text-[#5C6B7E]">
                <th className="py-3 px-4 font-semibold">Tag</th>
                <th className="py-3 px-4 font-semibold">Equipment</th>
                <th className="py-3 px-4 font-semibold">Criticality</th>
                <th className="py-3 px-4 font-semibold">Condition</th>
                <th className="py-3 px-4 font-semibold text-right">Temp (C)</th>
                <th className="py-3 px-4 font-semibold text-right">Vib (mm/s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8EF]">
              {filtered.map((asset) => (
                <tr
                  key={asset.tag}
                  onClick={() => setSelectedTag(asset.tag)}
                  className={`cursor-pointer hover:bg-slate-50 ${
                    selectedAsset.tag === asset.tag ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-mono font-semibold text-[#1769C2]">{asset.tag}</td>
                  <td className="py-3 px-4 text-[#101B2B] font-medium">{asset.name}</td>
                  <td className="py-3 px-4 text-[#5C6B7E]">{asset.criticality}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{asset.condition}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">{asset.tempC.toFixed(1)}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">{asset.vibrationMmS.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="xl:col-span-4 bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
          <p className="font-mono text-xs text-[#1769C2]">{selectedAsset.tag}</p>
          <h2 className="type-card-title text-[#101B2B]">{selectedAsset.name}</h2>
          <div className="space-y-2 type-body-sm text-[#5C6B7E] border-t border-b border-[#E3E8EF] py-3">
            <p>Unit: <span className="font-semibold text-[#101B2B]">{selectedAsset.unit}</span></p>
            <p>Criticality: <span className="font-semibold text-[#101B2B]">{selectedAsset.criticality}</span></p>
            <p>Status: <span className="font-semibold text-[#101B2B]">{selectedAsset.condition}</span></p>
            <p>Last Record: <span className="font-semibold text-[#101B2B]">{selectedAsset.lastInspection}</span></p>
          </div>
          <button
            type="button"
            onClick={() => markInspected(selectedAsset.tag)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] rounded-md cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Log Demo Inspection Complete</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function WorkplaceOperationsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">
          Operational Performance (Demo Simulation)
        </h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Representative 24-hour operating trend illustrating how NUSA Business Operations tracks key performance bands and exceptions.
        </p>
      </div>

      <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#101B2B]">
            Compression Bay B · C-302B Bearing Profile (Demo Trend)
          </h2>
          <span className="font-mono text-xs text-[#5C6B7E]">Alarm Threshold: 85.0 C</span>
        </div>

        <svg viewBox="0 0 640 180" className="w-full h-48" aria-label="Simulated bearing temperature chart">
          <line x1="40" y1="30" x2="620" y2="30" stroke="#DC2626" strokeDasharray="4 4" strokeWidth="1" />
          <text x="44" y="24" fill="#DC2626" fontSize="11" fontFamily="monospace">85 C OEM Limit</text>
          <line x1="40" y1="90" x2="620" y2="90" stroke="#E2E8F0" />
          <line x1="40" y1="150" x2="620" y2="150" stroke="#E2E8F0" />
          <polyline
            fill="none"
            stroke="#1769C2"
            strokeWidth="2.5"
            points="40,132 110,126 180,120 250,115 320,104 390,92 460,72 530,54 600,42"
          />
          <polyline
            fill="none"
            stroke="#06B6D4"
            strokeWidth="2"
            points="40,145 110,142 180,140 250,136 320,130 390,126 460,118 530,110 600,104"
          />
        </svg>

        <div className="flex flex-wrap items-center gap-6 type-meta text-[#5C6B7E] pt-2 border-t border-[#F0F3F7]">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-[#1769C2]" />
            <span>Drive-End Bearing Temp (Demo)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-[#06B6D4]" />
            <span>Non-Drive-End Bearing Temp (Demo)</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function WorkplaceDataView() {
  const mappings = [
    { source: 'DCS.COMP.C302B.TE_104', asset: 'Operations Stream A', target: 'Business Operations', status: 'Planned Connector' },
    { source: 'PLC.KILN.K204.VIB_DRV', asset: 'Equipment Monitor', target: 'Analytics', status: 'Planned Connector' },
    { source: 'SCADA.UTIL.P101A.FLOW', asset: 'Utility Flow Stream', target: 'Business Operations', status: 'Planned Connector' },
    { source: 'CMMS.WO_HISTORY_SYNC', asset: 'Maintenance Logs', target: 'AI Assistants', status: 'Planned Connector' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="type-eyebrow text-[#1769C2]">INTEGRATIONS · API READINESS</p>
        <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">Data &amp; Connectivity</h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Canonical data mapping schema showing how external API, ERP, and system connectors feed NUSA modules.
        </p>
      </div>

      <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-[#E3E8EF] text-[#5C6B7E]">
              <th className="py-3 px-4 font-semibold">Source Tag / Feed</th>
              <th className="py-3 px-4 font-semibold">Canonical Stream</th>
              <th className="py-3 px-4 font-semibold">NUSA Module</th>
              <th className="py-3 px-4 font-semibold">Architecture Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E8EF]">
            {mappings.map((m) => (
              <tr key={m.source}>
                <td className="py-3 px-4 font-mono text-xs text-[#1769C2]">{m.source}</td>
                <td className="py-3 px-4 font-medium text-[#101B2B]">{m.asset}</td>
                <td className="py-3 px-4 text-[#5C6B7E]">{m.target}</td>
                <td className="py-3 px-4 font-mono text-xs text-[#5C6B7E]">{m.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
