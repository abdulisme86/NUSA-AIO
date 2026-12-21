import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Cpu,
  FileBarChart2,
  FlaskConical,
  FolderKanban,
  MessageSquare,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRODUCTS_CATALOG } from '../../data/products';
import { SITE_CONFIG } from '../../data/siteConfig';
import { StatusLabel } from '../../components/shared/StatusLabel';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import { authFetch } from '../../lib/firebase';

type ProjectStage = 'UNDERSTAND' | 'CONNECT' | 'ANALYZE' | 'DECIDE' | 'EXECUTE' | 'LEARN';

interface WorkspaceProjectItem {
  id: number;
  code: string;
  name: string;
  stage: ProjectStage;
  lead: string;
  progress: number;
  dueLabel: string;
  notes: string;
  updatedAt: string;
}

interface WorkspaceAssetSummary {
  id: number;
  tag: string;
  name: string;
  unit: string;
  criticality: string;
  condition: string;
  tempC: number;
  vibrationMmS: number;
  lastInspectionNote: string;
}

interface WorkspaceTaskItem {
  id: number;
  title: string;
  priority: 'High' | 'Medium' | 'Normal';
  assetTag: string | null;
  done: boolean;
}

interface WorkspaceDocSummary {
  id: number;
  title: string;
  discipline: string;
  visibility: string;
}

interface WorkspaceReportItem {
  id: number;
  templateType: 'shift' | 'reliability' | 'audit' | 'custom';
  title: string;
  content: string;
  createdAt: string;
}

export function WorkplaceOverview({ demoRole }: { demoRole: string }) {
  const { user, activeWorkspace } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [projects, setProjects] = useState<WorkspaceProjectItem[]>([]);
  const [assets, setAssets] = useState<WorkspaceAssetSummary[]>([]);
  const [tasks, setTasks] = useState<WorkspaceTaskItem[]>([]);
  const [docs, setDocs] = useState<WorkspaceDocSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/overview`);
      const data = (await res.json()) as {
        overview?: {
          projects: WorkspaceProjectItem[];
          assets: WorkspaceAssetSummary[];
          tasks: WorkspaceTaskItem[];
          documents: WorkspaceDocSummary[];
        };
        error?: string;
      };
      if (!res.ok || !data.overview) {
        throw new Error(data.error || 'Failed to load workspace overview.');
      }
      setProjects(data.overview.projects);
      setAssets(data.overview.assets);
      setTasks(data.overview.tasks);
      setDocs(data.overview.documents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace overview.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleToggleTask(task: WorkspaceTaskItem) {
    if (!orgId) return;
    const nextDone = !task.done;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: nextDone } : t)));
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: nextDone }),
      });
      if (!res.ok) {
        throw new Error('Could not update task.');
      }
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: task.done } : t)));
      setError(err instanceof Error ? err.message : 'Could not update task.');
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !newTaskTitle.trim() || addingTask) return;
    setAddingTask(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/tasks`, {
        method: 'POST',
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          priority: 'Normal',
        }),
      });
      const data = (await res.json()) as { task?: WorkspaceTaskItem; error?: string };
      if (!res.ok || !data.task) {
        throw new Error(data.error || 'Failed to create task.');
      }
      setTasks((prev) => [data.task!, ...prev]);
      setNewTaskTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task.');
    } finally {
      setAddingTask(false);
    }
  }

  async function handleDeleteTask(taskId: number) {
    if (!orgId) return;
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Failed to delete task.');
      }
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete task.');
    }
  }

  const canEdit = activeWorkspace?.role !== 'viewer';

  const shortcuts = [
    { name: 'AI Assistants', to: '/app/ai-assistants', icon: MessageSquare, note: 'Document search & drafting support' },
    { name: 'Company', to: '/app/company', icon: BookOpen, note: 'Profile, vision & governance' },
    { name: 'Business Operations', to: '/app/operations', icon: Activity, note: `${assets.length} tracked operational items` },
    { name: 'Projects', to: '/app/projects', icon: FolderKanban, note: `${projects.length} active initiatives` },
    { name: 'People & Teams', to: '/app/people', icon: FlaskConical, note: 'Team roles & assistant access' },
    { name: 'Integrations', to: '/app/integrations', icon: Cpu, note: 'API readiness & connectors' },
  ];

  const openTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="space-y-6">
      {/* Clean Executive Greeting Header */}
      <div className="bg-white border border-[#E3E8EF] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="type-eyebrow text-[#1769C2]">
            {activeWorkspace ? `${activeWorkspace.name} · NUSA BUSINESS OS` : 'NUSA DASHBOARD'}
          </p>
          <h1 className="type-subsection-title text-[#101B2B]">
            Welcome back, {user?.displayName ?? demoRole}
          </h1>
          <p className="type-body-sm text-[#5C6B7E]">
            Unified workspace for {activeWorkspace?.workspacePersona ?? demoRole} connecting
            operations, projects, teams, documents, analytics, and AI assistants.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/app/ai-assistants"
            className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#1256A1] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Open AI Assistants</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/app/documents"
            className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-[#101B2B] bg-[#F7F8FA] hover:bg-[#EAF2FC] border border-[#E3E8EF] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Documents</span>
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-800 type-body-sm">
          {error}
        </div>
      )}

      {/* Flat 4-Metric KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Projects', value: projects.length, to: '/app/projects', note: 'Tracked initiatives' },
          { label: 'Operations Items', value: assets.length, to: '/app/operations', note: 'Monitored records' },
          { label: 'Open Tasks', value: openTaskCount, to: '/app/projects', note: `${tasks.length} total logged` },
          { label: 'Indexed Documents', value: docs.length, to: '/app/documents', note: 'AI-ready knowledge' },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-white border border-[#E3E8EF] hover:border-[#1769C2]/40 rounded-xl p-5 transition-colors space-y-1.5"
          >
            <p className="text-[12.5px] font-medium text-[#5C6B7E]">{kpi.label}</p>
            <p className="font-display text-[1.75rem] font-bold text-[#101B2B] tabular-nums leading-none">
              {loading && kpi.value === 0 ? '—' : kpi.value}
            </p>
            <p className="text-[12px] text-[#8A97A8]">{kpi.note}</p>
          </Link>
        ))}
      </div>

      {/* Application Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shortcuts.map((sc) => {
          const Icon = sc.icon;
          return (
            <Link
              key={sc.to}
              to={sc.to}
              className="bg-white border border-[#E3E8EF] rounded-xl p-5 hover:border-[#1769C2]/40 transition-colors flex items-start gap-3.5 group"
            >
              <span className="w-9 h-9 rounded-lg bg-[#EAF2FC] text-[#1769C2] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[15px] font-semibold text-[#101B2B] group-hover:text-[#1769C2] transition-colors">
                  {sc.name}
                </p>
                <p className="type-meta text-[#5C6B7E] mt-0.5">{sc.note}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Overview Grid: Active Projects, Asset Watch, Tasks, Knowledge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Active Projects */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#101B2B] inline-flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
                <span>Active Projects</span>
              </h2>
              <Link to="/app/projects" className="text-sm font-medium text-[#1769C2] hover:underline">
                View All
              </Link>
            </div>
            <div className="divide-y divide-[#F0F3F7]">
              {loading && projects.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">Loading projects...</p>
              ) : projects.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">No active projects yet.</p>
              ) : (
                projects.slice(0, 4).map((prj) => (
                  <div key={prj.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#101B2B] truncate">{prj.name}</p>
                      <p className="type-meta text-[#5C6B7E] mt-0.5">
                        {prj.code} · Stage: {prj.stage} · {prj.lead} · {prj.dueLabel}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#1769C2] tabular-nums shrink-0">
                      {prj.progress}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Asset Watchlist */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#101B2B]">
                Asset Watchlist
              </h2>
              <Link to="/app/operations" className="text-sm font-medium text-[#1769C2] hover:underline">
                Open Operations
              </Link>
            </div>
            <div className="divide-y divide-[#F0F3F7]">
              {loading && assets.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">Loading asset telemetry...</p>
              ) : assets.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">No assets registered yet.</p>
              ) : (
                assets.slice(0, 4).map((asset) => (
                  <div key={asset.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#101B2B] truncate">
                        <span className="font-mono text-[#1769C2]">{asset.tag}</span> · {asset.name}
                      </p>
                      <p className="type-meta text-[#5C6B7E] mt-0.5 truncate">
                        {asset.unit} · {asset.condition}
                      </p>
                    </div>
                    <span className="font-mono text-sm text-[#3A4859] tabular-nums shrink-0">
                      {asset.tempC.toFixed(1)} C · {asset.vibrationMmS.toFixed(1)} mm/s
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Action Tasks */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF]">
              <h2 className="font-display text-base font-semibold text-[#101B2B] inline-flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
                <span>Action Tasks</span>
              </h2>
            </div>

            {canEdit && (
              <form onSubmit={(e) => void handleAddTask(e)} className="p-3 border-b border-[#F0F3F7] flex gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add engineering follow-up task..."
                  aria-label="New task title"
                  className="flex-1 px-3 py-1.5 text-sm border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
                />
                <button
                  type="submit"
                  disabled={addingTask}
                  aria-label="Add task"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-50 rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>
            )}

            <div className="divide-y divide-[#F0F3F7]">
              {tasks.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">No tasks queued.</p>
              ) : (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    className="px-5 py-3.5 flex items-start justify-between gap-3 text-sm hover:bg-slate-50"
                  >
                    <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={t.done}
                        onChange={() => void handleToggleTask(t)}
                        className="mt-1 accent-[#1769C2]"
                      />
                      <span className={t.done ? 'line-through text-slate-400' : 'text-[#3A4859]'}>
                        {t.title}
                      </span>
                    </label>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteTask(t.id)}
                        aria-label={`Delete task ${t.title}`}
                        className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Indexed Documents */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#101B2B]">
                Indexed Documents &amp; Standards
              </h2>
              <Link to="/app/documents" className="text-sm font-medium text-[#1769C2] hover:underline">
                Open Library
              </Link>
            </div>
            <div className="divide-y divide-[#F0F3F7]">
              {docs.length === 0 ? (
                <div className="p-5 space-y-2">
                  <p className="type-body-sm text-[#5C6B7E]">
                    No documents uploaded yet. Upload SOPs, policies, or notes for grounded AI Assistant answers.
                  </p>
                  <Link
                    to="/app/documents"
                    className="inline-block text-sm font-semibold text-[#1769C2] hover:underline"
                  >
                    Upload First Document →
                  </Link>
                </div>
              ) : (
                docs.map((doc) => (
                  <div key={doc.id} className="px-5 py-3.5 text-sm">
                    <p className="font-semibold text-[#101B2B] truncate">{doc.title}</p>
                    <p className="type-meta text-[#5C6B7E] mt-0.5 font-mono">
                      DOC-{doc.id} · {doc.discipline} · {doc.visibility}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkplaceApplicationsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">Connected Capabilities</h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Modular capabilities available inside the unified NUSA platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PRODUCTS_CATALOG.map((app) => (
          <div key={app.slug} className="bg-white border border-[#E3E8EF] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 type-meta">
                <span className="text-[#5C6B7E]">{app.category}</span>
                <StatusLabel status={app.status} />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#101B2B]">{app.name}</h2>
              <p className="type-body-sm text-[#5C6B7E]">{app.shortDescription}</p>
            </div>
            <div className="pt-3 border-t border-[#F0F3F7] flex items-center justify-between text-sm">
              <Link to={app.workplaceTarget} className="font-semibold text-[#1769C2] hover:underline">
                Open Module →
              </Link>
              <Link to={`/products/${app.slug}`} className="text-[#5C6B7E] hover:text-[#101B2B]">
                Product Spec
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const STAGES: ProjectStage[] = [
  'UNDERSTAND',
  'CONNECT',
  'ANALYZE',
  'DECIDE',
  'EXECUTE',
  'LEARN',
];

export function WorkplaceProjectsView() {
  const { activeWorkspace } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [projects, setProjects] = useState<WorkspaceProjectItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [newStage, setNewStage] = useState<ProjectStage>('UNDERSTAND');
  const [newLead, setNewLead] = useState('Reliability Engineering');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEdit = activeWorkspace?.role !== 'viewer';
  const canDelete =
    activeWorkspace?.role === 'owner' ||
    activeWorkspace?.role === 'admin' ||
    activeWorkspace?.role === 'engineer';

  const loadProjects = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/projects`);
      const data = (await res.json()) as { projects?: WorkspaceProjectItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to load projects.');
      setProjects(data.projects ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace projects.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  async function addProject(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !newName.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/projects`, {
        method: 'POST',
        body: JSON.stringify({
          name: newName.trim(),
          stage: newStage,
          lead: newLead.trim() || 'Reliability Engineering',
          dueLabel: 'Active Sprint',
        }),
      });
      const data = (await res.json()) as { project?: WorkspaceProjectItem; error?: string };
      if (!res.ok || !data.project) throw new Error(data.error || 'Failed to create project.');
      setProjects((prev) => [data.project!, ...prev]);
      setNewName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create project.');
    } finally {
      setSubmitting(false);
    }
  }

  async function updateProject(projectId: number, patch: { stage?: ProjectStage; progress?: number }) {
    if (!orgId) return;
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { project?: WorkspaceProjectItem; error?: string };
      if (!res.ok || !data.project) throw new Error(data.error || 'Failed to update project.');
      setProjects((prev) => prev.map((p) => (p.id === projectId ? data.project! : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update project.');
    }
  }

  async function removeProject(projectId: number) {
    if (!orgId) return;
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/projects/${projectId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to delete project.');
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete project.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-eyebrow text-[#1769C2]">NUSA · PROJECT COORDINATION</p>
        <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">Projects</h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Track initiatives, milestones, ownership, and delivery progress inside one connected view.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm">
          {error}
        </div>
      )}

      {canEdit && (
        <form onSubmit={(e) => void addProject(e)} className="bg-white border border-[#E3E8EF] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label htmlFor="proj-name" className="block type-meta font-medium text-[#3A4859]">
              Initiative Name
            </label>
            <input
              id="proj-name"
              type="text"
              required
              minLength={2}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Cooling Tower Vibration Audit"
              className="mt-1 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="proj-lead" className="block type-meta font-medium text-[#3A4859]">
              Lead Discipline
            </label>
            <input
              id="proj-lead"
              type="text"
              value={newLead}
              onChange={(e) => setNewLead(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="proj-stage" className="block type-meta font-medium text-[#3A4859]">
              Stage
            </label>
            <select
              id="proj-stage"
              value={newStage}
              onChange={(e) => setNewStage(e.target.value as ProjectStage)}
              className="mt-1 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-2 type-button text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-50 rounded-md cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Add Project'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E3E8EF] rounded-xl divide-y divide-[#E3E8EF]">
        {loading && projects.length === 0 ? (
          <p className="p-5 type-body-sm text-[#5C6B7E]">Loading workspace projects...</p>
        ) : projects.length === 0 ? (
          <p className="p-5 type-body-sm text-[#5C6B7E]">No projects registered for this workspace yet.</p>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-mono text-xs text-[#1769C2]">
                  {p.code} · Stage: {p.stage}
                </p>
                <h2 className="font-display text-lg font-semibold text-[#101B2B]">{p.name}</h2>
                <p className="type-meta text-[#5C6B7E]">
                  {p.lead} · {p.dueLabel}
                </p>
                {p.notes && <p className="type-body-sm text-[#5C6B7E]">{p.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {canEdit && (
                  <select
                    aria-label={`Stage for ${p.name}`}
                    value={p.stage}
                    onChange={(e) =>
                      void updateProject(p.id, { stage: e.target.value as ProjectStage })
                    }
                    className="px-2.5 py-1.5 text-sm border border-[#E3E8EF] rounded-md bg-white"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                )}

                <span className="font-mono text-base font-semibold text-[#101B2B] tabular-nums min-w-[3.25rem] text-right">
                  {p.progress}%
                </span>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      void updateProject(p.id, { progress: Math.min(100, p.progress + 10) })
                    }
                    className="px-3 py-1.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded cursor-pointer"
                  >
                    +10%
                  </button>
                )}

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void removeProject(p.id)}
                    aria-label={`Delete project ${p.name}`}
                    className="p-2 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function WorkplaceReportsView() {
  const { activeWorkspace } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [selectedTemplate, setSelectedTemplate] = useState<'shift' | 'reliability' | 'audit'>('shift');
  const [reports, setReports] = useState<WorkspaceReportItem[]>([]);
  const [liveContext, setLiveContext] = useState<{
    assetCount: number;
    watchAssets: WorkspaceAssetSummary[];
    projectCount: number;
    openTasksCount: number;
    projects: WorkspaceProjectItem[];
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEdit = activeWorkspace?.role !== 'viewer';
  const canDelete =
    activeWorkspace?.role === 'owner' ||
    activeWorkspace?.role === 'admin' ||
    activeWorkspace?.role === 'engineer';

  const loadReports = useCallback(async () => {
    if (!orgId) return;
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/reports`);
      const data = (await res.json()) as {
        reports?: WorkspaceReportItem[];
        liveContext?: {
          assetCount: number;
          watchAssets: WorkspaceAssetSummary[];
          projectCount: number;
          openTasksCount: number;
          projects: WorkspaceProjectItem[];
        };
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to load reports.');
      setReports(data.reports ?? []);
      if (data.liveContext) setLiveContext(data.liveContext);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    }
  }, [orgId]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const watchListText =
    liveContext && liveContext.watchAssets.length > 0
      ? liveContext.watchAssets
          .map(
            (a) =>
              `- ${a.tag} (${a.name}): ${a.condition} | ${a.tempC.toFixed(1)} C / ${a.vibrationMmS.toFixed(1)} mm/s`,
          )
          .join('\n')
      : '- All monitored plant assets are currently Nominal.';

  const projectsText =
    liveContext && liveContext.projects.length > 0
      ? liveContext.projects
          .map((p) => `- ${p.code}: ${p.name} [${p.stage}] — ${p.progress}%`)
          .join('\n')
      : '- No active projects logged.';

  const reportTitle =
    selectedTemplate === 'shift'
      ? `Operations Exception Digest — ${activeWorkspace?.name ?? 'Organization'}`
      : selectedTemplate === 'reliability'
        ? `Operational Health Summary — ${activeWorkspace?.name ?? 'Organization'}`
        : `Governance & Project Audit Digest — ${activeWorkspace?.name ?? 'Organization'}`;

  const reportBody =
    selectedTemplate === 'shift'
      ? `NUSA — OPERATIONS EXCEPTION DIGEST\nOrganization: ${activeWorkspace?.name ?? 'Organization'}\nItems Tracked: ${liveContext?.assetCount ?? 0} | Open Tasks: ${liveContext?.openTasksCount ?? 0}\n\nPriority Watchlist:\n${watchListText}\n\nGenerated directly from live organization records.`
      : selectedTemplate === 'reliability'
        ? `NUSA — OPERATIONAL HEALTH SUMMARY\nOrganization: ${activeWorkspace?.name ?? 'Organization'}\nItems Requiring Attention (${liveContext?.watchAssets.length ?? 0}):\n${watchListText}\n\nAction Required: Lead verification prior to work execution.`
        : `NUSA — GOVERNANCE & PROJECT AUDIT DIGEST\nActive Projects (${liveContext?.projectCount ?? 0}):\n${projectsText}\n\nApproval Gate: Authorized Human Sign-Off Enforced.`;

  async function saveSnapshot() {
    if (!orgId || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/reports`, {
        method: 'POST',
        body: JSON.stringify({
          templateType: selectedTemplate,
          title: reportTitle,
          content: reportBody,
        }),
      });
      const data = (await res.json()) as { report?: WorkspaceReportItem; error?: string };
      if (!res.ok || !data.report) throw new Error(data.error || 'Failed to save report.');
      setReports((prev) => [data.report!, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save report snapshot.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteReport(reportId: number) {
    if (!orgId) return;
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/reports/${reportId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Failed to delete report.');
      }
      setReports((prev) => prev.filter((r) => r.id !== reportId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete report.');
    }
  }

  async function copyReport(text = reportBody) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-eyebrow text-[#1769C2]">NUSA · ANALYTICS &amp; REPORTING</p>
        <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">Analytics</h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Generate and archive executive summaries, operational digests, and project traceability reports from live records.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'shift' as const, label: 'Operations Digest' },
          { id: 'reliability' as const, label: 'Health Summary' },
          { id: 'audit' as const, label: 'Project Audit Pack' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedTemplate(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-md border cursor-pointer ${
              selectedTemplate === tab.id
                ? 'bg-[#101B2B] text-white border-[#101B2B]'
                : 'bg-white text-[#3A4859] border-[#E3E8EF] hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3E8EF] flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#101B2B]">
            <FileBarChart2 className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
            <span>{reportTitle}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void copyReport()}
              className="px-3.5 py-1.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
            >
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
            {canEdit && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveSnapshot()}
                className="px-3.5 py-1.5 text-sm font-semibold text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-50 rounded cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Report Snapshot'}
              </button>
            )}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-slate-800 bg-slate-50 whitespace-pre-wrap leading-relaxed">
          {reportBody}
        </pre>
      </div>

      {reports.length > 0 && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl divide-y divide-[#E3E8EF]">
          <div className="px-5 py-3.5">
            <h2 className="font-display text-base font-semibold text-[#101B2B]">
              Saved Report Archive ({reports.length})
            </h2>
          </div>
          {reports.map((rep) => (
            <div key={rep.id} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase text-[#1769C2]">
                    {rep.templateType} · {new Date(rep.createdAt).toLocaleString()}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#101B2B] mt-0.5">
                    {rep.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void copyReport(rep.content)}
                    className="px-3 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    Copy
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteReport(rep.id)}
                      aria-label={`Delete report ${rep.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              <pre className="p-3.5 text-xs font-mono text-[#3A4859] bg-slate-50 border border-[#E3E8EF] rounded whitespace-pre-wrap">
                {rep.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface AuditEvent {
  id: number;
  action: string;
  targetType: string;
  createdAt: string;
  actorName: string | null;
}

export function WorkplaceSettingsView() {
  const { user, activeWorkspace, updatePreferences, signOutUser } = useWorkplaceAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? 'Reliability Engineer');
  const [workspacePersona, setWorkspacePersona] = useState(
    activeWorkspace?.workspacePersona ?? 'Reliability Engineer',
  );
  const [workspaceName, setWorkspaceName] = useState(activeWorkspace?.name ?? '');
  const [industrySector, setIndustrySector] = useState(
    activeWorkspace?.industrySector ?? 'Process & Manufacturing',
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);

  React.useEffect(() => {
    setDisplayName(user?.displayName ?? '');
    setJobTitle(user?.jobTitle ?? 'Reliability Engineer');
  }, [user]);

  React.useEffect(() => {
    setWorkspacePersona(activeWorkspace?.workspacePersona ?? 'Reliability Engineer');
    setWorkspaceName(activeWorkspace?.name ?? '');
    setIndustrySector(activeWorkspace?.industrySector ?? 'Process & Manufacturing');

    if (!activeWorkspace?.organizationId) return;
    let cancelled = false;
    void authFetch(`/api/workspaces/${activeWorkspace.organizationId}/audit-logs`)
      .then((res) => (res.ok ? res.json() : { logs: [] }))
      .then((data: { logs?: AuditEvent[] }) => {
        if (!cancelled) setAuditLogs(data.logs ?? []);
      })
      .catch(() => {
        if (!cancelled) setAuditLogs([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeWorkspace]);

  const canManageOrg =
    activeWorkspace?.role === 'owner' || activeWorkspace?.role === 'admin';

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    const ok = await updatePreferences({
      displayName,
      jobTitle,
      workspacePersona,
      ...(canManageOrg ? { workspaceName, industrySector } : {}),
    });
    setSaving(false);
    if (ok) {
      setSavedNotice('Account and organization preferences saved.');
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">Settings</h1>
        <p className="type-body text-[#5C6B7E] mt-1">
          Manage your profile, role, organization details, usage limits, and activity visibility.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSave(e)}
        className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-display-name" className="block type-label text-[#3A4859]">
              Full Name
            </label>
            <input
              id="settings-display-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>

          <div>
            <label htmlFor="settings-email" className="block type-label text-[#3A4859]">
              Verified Email
            </label>
            <input
              id="settings-email"
              type="email"
              disabled
              value={user?.email ?? ''}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] bg-slate-50 text-[#5C6B7E] rounded-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-persona" className="block type-label text-[#3A4859]">
              Organization Role Persona
            </label>
            <select
              id="settings-persona"
              value={workspacePersona}
              onChange={(e) => {
                setWorkspacePersona(e.target.value);
                setJobTitle(e.target.value);
              }}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white focus:outline-none focus:border-[#1769C2]"
            >
              <option value="Reliability Engineer">Reliability Engineer</option>
              <option value="Plant Operations Lead">Plant Operations Lead</option>
              <option value="Process Engineering Lead">Process Engineering Lead</option>
              <option value="OT/IT Integration Architect">OT/IT Integration Architect</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-ws-name" className="block type-label text-[#3A4859]">
              Organization Name
            </label>
            <input
              id="settings-ws-name"
              type="text"
              disabled={!canManageOrg}
              minLength={2}
              maxLength={80}
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md disabled:bg-slate-50 disabled:text-[#5C6B7E] focus:outline-none focus:border-[#1769C2]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="settings-sector" className="block type-label text-[#3A4859]">
            Industry Sector
          </label>
          <select
            id="settings-sector"
            disabled={!canManageOrg}
            value={industrySector}
            onChange={(e) => setIndustrySector(e.target.value)}
            className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white disabled:bg-slate-50 disabled:text-[#5C6B7E] focus:outline-none focus:border-[#1769C2]"
          >
            <option value="Process & Manufacturing">Process &amp; Manufacturing</option>
            <option value="Energy, Oil & Gas">Energy, Oil &amp; Gas</option>
            <option value="Power & Utilities">Power &amp; Utilities</option>
            <option value="Mining & Minerals">Mining &amp; Minerals</option>
            <option value="Petrochemical & Refining">Petrochemical &amp; Refining</option>
          </select>
        </div>

        {savedNotice && (
          <p className="type-body-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3.5 py-2.5">
            {savedNotice}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E3E8EF]">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 type-button text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-60 rounded-md cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>

          <button
            type="button"
            onClick={() => void signOutUser()}
            className="px-4 py-2.5 type-button text-[#3A4859] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </form>

      {activeWorkspace && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="type-eyebrow text-[#1769C2]">ACTIVE SUBSCRIPTION PLAN</p>
              <h2 className="type-card-title font-bold text-[#101B2B] mt-0.5">
                {activeWorkspace.planLabel}
              </h2>
            </div>
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wide bg-slate-100 text-slate-800 rounded">
              Role: {activeWorkspace.role}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="p-3 bg-slate-50 border border-[#E3E8EF] rounded">
              <p className="type-meta text-[#5C6B7E]">AI Messages / Mo</p>
              <p className="font-mono text-lg font-bold text-[#101B2B] mt-0.5">
                {activeWorkspace.limits.monthlyMessageLimit.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-[#E3E8EF] rounded">
              <p className="type-meta text-[#5C6B7E]">Documents</p>
              <p className="font-mono text-lg font-bold text-[#101B2B] mt-0.5">
                {activeWorkspace.limits.documentLimit.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-[#E3E8EF] rounded">
              <p className="type-meta text-[#5C6B7E]">Storage Limit</p>
              <p className="font-mono text-lg font-bold text-[#101B2B] mt-0.5">
                {activeWorkspace.limits.storageMbLimit} MB
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-[#E3E8EF] rounded">
              <p className="type-meta text-[#5C6B7E]">Organization Seats</p>
              <p className="font-mono text-lg font-bold text-[#101B2B] mt-0.5">
                {activeWorkspace.limits.seatLimit}
              </p>
            </div>
          </div>

          <p className="type-meta text-[#5C6B7E]">NUSA BUSINESS OS</p>
        </div>
      )}

      {auditLogs.length > 0 && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E3E8EF]">
            <h2 className="font-display text-base font-semibold text-[#101B2B]">
              Recent Activity
            </h2>
          </div>
          <div className="divide-y divide-[#F0F3F7]">
            {auditLogs.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
              >
                <span className="font-medium text-slate-800">
                  {item.actorName ?? 'System'} · <span className="font-mono text-xs text-[#1769C2]">{item.action}</span>
                </span>
                <span className="type-meta text-[#5C6B7E]">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
