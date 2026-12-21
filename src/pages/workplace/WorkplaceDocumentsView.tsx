import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Lock,
  MessageSquare,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import { authFetch } from '../../lib/firebase';

interface WorkspaceDocumentItem {
  id: number;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  discipline: string;
  visibility: 'private' | 'organization';
  sourceType: 'upload' | 'knowledge_note';
  summary: string;
  chunkCount: number;
  status: string;
  uploadedByUserId: number | null;
  uploadedByName: string | null;
  createdAt: string;
}

interface DocumentQuota {
  documentsUsed: number;
  documentLimit: number;
  storageBytesUsed: number;
  storageMbLimit: number;
}

interface SemanticMatch {
  documentId: number;
  title: string;
  discipline: string;
  visibility: 'private' | 'organization';
  chunkIndex: number;
  content: string;
  similarity: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function WorkplaceDocumentsView() {
  const { activeWorkspace, user } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [documents, setDocuments] = useState<WorkspaceDocumentItem[]>([]);
  const [quota, setQuota] = useState<DocumentQuota | null>(null);
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'private' | 'organization'>('all');
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState('Reliability Engineering');
  const [visibility, setVisibility] = useState<'private' | 'organization'>('private');
  const [uploading, setUploading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [semanticMatches, setSemanticMatches] = useState<SemanticMatch[] | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDocuments = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(
        `/api/workspaces/${orgId}/documents?visibility=${visibilityFilter}`,
      );
      const data = (await res.json()) as {
        documents?: WorkspaceDocumentItem[];
        quota?: DocumentQuota;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load documents.');
      }
      setDocuments(data.documents ?? []);
      if (data.quota) setQuota(data.quota);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace documents.');
    } finally {
      setLoading(false);
    }
  }, [orgId, visibilityFilter]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !selectedFile || uploading) return;

    setUploading(true);
    setError(null);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (title.trim()) formData.append('title', title.trim());
      formData.append('discipline', discipline);
      formData.append('visibility', visibility);

      const res = await authFetch(`/api/workspaces/${orgId}/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        document?: WorkspaceDocumentItem;
        quota?: DocumentQuota;
        error?: string;
      };
      if (!res.ok || !data.document) {
        throw new Error(data.error || 'Document upload failed.');
      }

      setNotice(
        `Indexed "${data.document.title}" (${data.document.chunkCount} searchable chunks). NUSA AI Assistants can now reference this document.`,
      );
      setSelectedFile(null);
      setTitle('');
      if (data.quota) setQuota(data.quota);
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload document.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSemanticSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId) return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSemanticMatches(null);
      return;
    }

    setSearching(true);
    setError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/documents/search`, {
        method: 'POST',
        body: JSON.stringify({ query: q, visibility: visibilityFilter }),
      });
      const data = (await res.json()) as {
        matches?: SemanticMatch[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Semantic search failed.');
      }
      setSemanticMatches(data.matches ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run semantic search.');
    } finally {
      setSearching(false);
    }
  }

  async function handleDelete(docId: number) {
    if (!orgId) return;
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/documents/${docId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { quota?: DocumentQuota; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete document.');
      }
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (data.quota) setQuota(data.quota);
      if (semanticMatches) {
        setSemanticMatches((prev) => (prev ? prev.filter((m) => m.documentId !== docId) : null));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete document.');
    }
  }

  const canAdminDelete =
    activeWorkspace?.role === 'owner' || activeWorkspace?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="type-eyebrow text-[#1769C2]">DOCUMENT INTELLIGENCE · VECTOR RAG</p>
          <h1 className="type-subsection-title font-bold text-[#101B2B] mt-1">My Documents</h1>
          <p className="type-body text-[#5C6B7E] mt-1">
            Upload company policies, SOPs, reports, and technical references (PDF, DOCX, TXT, MD, CSV) for grounded NUSA AI Assistant answers.
          </p>
        </div>

        {quota && (
          <div className="bg-white border border-[#E3E8EF] rounded-xl px-4 py-3 text-sm shrink-0 space-y-0.5">
            <p className="font-semibold text-[#101B2B]">
              Documents: <span className="font-mono">{quota.documentsUsed}/{quota.documentLimit}</span>
            </p>
            <p className="type-meta text-[#5C6B7E]">
              Storage: <span className="font-mono">{formatBytes(quota.storageBytesUsed)}</span> / {quota.storageMbLimit} MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm flex items-start justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 type-body-sm flex flex-wrap items-center justify-between gap-3">
          <span>{notice}</span>
          <Link to="/app/ai-assistants" className="font-semibold underline">
            Open AI Assistants →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Indexing Form */}
        <form
          onSubmit={(e) => void handleUpload(e)}
          className="lg:col-span-4 bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#1769C2]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-[#101B2B]">
              Upload &amp; Index Document
            </h2>
          </div>

          <div>
            <label htmlFor="doc-file-input" className="block type-label text-[#3A4859]">
              Select File (max 10 MB)
            </label>
            <input
              id="doc-file-input"
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setSelectedFile(file);
                if (file && !title.trim()) {
                  setTitle(file.name.replace(/\.[^.]+$/, ''));
                }
              }}
              className="mt-1.5 block w-full text-sm text-[#3A4859] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-[#101B2B] hover:file:bg-slate-200 cursor-pointer"
            />
            <p className="type-meta text-[#5C6B7E] mt-1">
              Supported: PDF, DOCX, TXT, MD, CSV
            </p>
          </div>

          <div>
            <label htmlFor="upload-doc-title" className="block type-label text-[#3A4859]">
              Document Title
            </label>
            <input
              id="upload-doc-title"
              type="text"
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Centrifugal Compressor OEM Manual"
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
            />
          </div>

          <div>
            <label htmlFor="upload-doc-discipline" className="block type-label text-[#3A4859]">
              Engineering Discipline
            </label>
            <select
              id="upload-doc-discipline"
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value)}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white focus:outline-none focus:border-[#1769C2]"
            >
              <option value="Reliability Engineering">Reliability Engineering</option>
              <option value="Process Engineering">Process Engineering</option>
              <option value="Industrial Operations">Industrial Operations</option>
              <option value="Maintenance & Turnaround">Maintenance &amp; Turnaround</option>
              <option value="HSE & Compliance">HSE &amp; Compliance</option>
            </select>
          </div>

          <div>
            <label htmlFor="upload-doc-visibility" className="block type-label text-[#3A4859]">
              Access Scope
            </label>
            <select
              id="upload-doc-visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as 'private' | 'organization')}
              className="mt-1.5 w-full px-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md bg-white focus:outline-none focus:border-[#1769C2]"
            >
              <option value="private">Private (Only Me)</option>
              <option value="organization">Organization Knowledge (Shared)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="w-full px-4 py-2.5 type-button text-white bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-50 rounded-md cursor-pointer"
          >
            {uploading ? 'Extracting & Vectorizing...' : 'Upload & Index'}
          </button>
        </form>

        {/* Search & Document Library */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-4 space-y-3">
            <form onSubmit={(e) => void handleSemanticSearch(e)} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!e.target.value.trim()) setSemanticMatches(null);
                  }}
                  placeholder="Semantic search across your indexed documents..."
                  aria-label="Semantic document search"
                  className="w-full pl-9 pr-3 py-2 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2]"
                />
              </div>
              <button
                type="submit"
                disabled={searching || searchQuery.trim().length < 2}
                className="px-4 py-2 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] disabled:opacity-50 rounded-md cursor-pointer whitespace-nowrap"
              >
                {searching ? 'Searching...' : 'Semantic Search'}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-md">
                {[
                  { id: 'all' as const, label: 'All Accessible' },
                  { id: 'private' as const, label: 'Private' },
                  { id: 'organization' as const, label: 'Organization Shared' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVisibilityFilter(tab.id)}
                    className={`px-3 py-1.5 text-sm font-medium rounded cursor-pointer ${
                      visibilityFilter === tab.id ? 'bg-white text-[#101B2B] shadow-xs' : 'text-[#5C6B7E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {semanticMatches && (
                <button
                  type="button"
                  onClick={() => {
                    setSemanticMatches(null);
                    setSearchQuery('');
                  }}
                  className="text-sm font-medium text-[#1769C2] hover:underline cursor-pointer"
                >
                  Clear Search Results
                </button>
              )}
            </div>
          </div>

          {semanticMatches && (
            <div className="bg-white border border-[#C7DCF5] rounded-md overflow-hidden">
              <div className="px-5 py-3 bg-[#EAF2FC]/70 border-b border-[#C7DCF5] flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#101B2B]">
                  Vector Search Matches ({semanticMatches.length})
                </h2>
                <span className="type-meta text-[#5C6B7E]">Ranked by semantic similarity</span>
              </div>
              {semanticMatches.length === 0 ? (
                <p className="p-5 type-body-sm text-[#5C6B7E]">
                  No relevant excerpts matched that query. Try broader engineering terms or upload a reference file.
                </p>
              ) : (
                <div className="divide-y divide-[#F0F3F7]">
                  {semanticMatches.map((m, idx) => (
                    <div key={`${m.documentId}-${m.chunkIndex}-${idx}`} className="p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#1769C2] font-semibold">
                          DOC-{m.documentId} · {m.title} (Part {m.chunkIndex + 1})
                        </span>
                        <span className="text-emerald-700 font-semibold">
                          {Math.round(m.similarity * 100)}% match
                        </span>
                      </div>
                      <p className="type-body-sm text-[#3A4859] whitespace-pre-line">{m.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="bg-white border border-[#E3E8EF] rounded-xl divide-y divide-[#E3E8EF]">
            {loading ? (
              <p className="p-5 type-body text-[#5C6B7E]">Loading documents...</p>
            ) : documents.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                <p className="type-body font-medium text-[#3A4859]">No indexed documents yet</p>
                <p className="type-body-sm text-[#5C6B7E]">
                  Upload your first policy, procedure, report, or CSV record to enable search and grounded AI Assistant answers.
                </p>
              </div>
            ) : (
              documents.map((doc) => {
                const canDelete = doc.uploadedByUserId === user?.id || canAdminDelete;
                return (
                  <div key={doc.id} className="p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#1769C2]">
                          <span>DOC-{doc.id}</span>
                          <span>·</span>
                          <span>{doc.discipline}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-[#3A4859] rounded">
                            {doc.visibility === 'private' ? (
                              <>
                                <Lock className="w-3 h-3" aria-hidden="true" />
                                <span>Private</span>
                              </>
                            ) : (
                              <>
                                <Users className="w-3 h-3" aria-hidden="true" />
                                <span>Organization</span>
                              </>
                            )}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#101B2B]">
                          {doc.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to="/app/ai-assistants"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1769C2] bg-slate-50 border border-[#E3E8EF] hover:border-[#1769C2] rounded-md"
                        >
                          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Query</span>
                        </Link>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(doc.id)}
                            aria-label={`Delete ${doc.title}`}
                            className="p-2 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="type-body-sm text-[#5C6B7E]">{doc.summary}</p>

                    <p className="type-meta text-[#5C6B7E]">
                      File: {doc.fileName} ({formatBytes(doc.sizeBytes)}) · {doc.chunkCount} chunks · Added by {doc.uploadedByName ?? 'Member'} on {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
