import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { Archive, FilePlus2, Pencil, Search, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import {
  RECORD_CATEGORIES,
  VALIDATION_LIMITS,
  validateWorkspaceRecordInput,
  type RecordCategory,
  type RecordStatus,
} from '../lib/validation';
import { useFirebase } from './FirebaseProvider';

export interface WorkspaceRecord {
  id: string;
  ownerId: string;
  title: string;
  category: RecordCategory;
  content: string;
  status: RecordStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return 'Saving...';
  }
  return ts.toDate().toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function categoryLabel(cat: RecordCategory): string {
  return RECORD_CATEGORIES.find((c) => c.value === cat)?.label ?? cat;
}

export function RecordsWorkspace() {
  const { user, authReady, signIn, authBusy } = useFirebase();
  const [records, setRecords] = useState<WorkspaceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RecordStatus>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecordCategory>('rule-fix');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setRecords([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    const path = 'records';
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: WorkspaceRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? ''),
            title: String(data.title ?? ''),
            category: (data.category as RecordCategory) ?? 'note',
            content: String(data.content ?? ''),
            status: (data.status as RecordStatus) ?? 'active',
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
          };
        });

        next.sort((a, b) => {
          const aMs = a.updatedAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          const bMs = b.updatedAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          return bMs - aMs;
        });

        setRecords(next);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setLoadError(error.message);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.content.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, statusFilter]);

  const activeCount = useMemo(
    () => records.filter((r) => r.status === 'active').length,
    [records]
  );
  const archivedCount = useMemo(
    () => records.filter((r) => r.status === 'archived').length,
    [records]
  );

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setCategory('rule-fix');
    setContent('');
    setFormError(null);
  }

  function startEdit(rec: WorkspaceRecord) {
    if (rec.status === 'archived') return;
    setEditingId(rec.id);
    setTitle(rec.title);
    setCategory(rec.category);
    setContent(rec.content);
    setFormError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;

    const validationError = validateWorkspaceRecordInput({ title, category, content });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      if (editingId) {
        const docPath = `records/${editingId}`;
        try {
          await updateDoc(doc(db, 'records', editingId), {
            title: title.trim(),
            category,
            content: content.trim(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, docPath);
        }
      } else {
        const colPath = 'records';
        try {
          await addDoc(collection(db, colPath), {
            ownerId: uid,
            title: title.trim(),
            category,
            content: content.trim(),
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, colPath);
        }
      }
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(rec: WorkspaceRecord) {
    if (!uid || rec.status === 'archived') return;
    const docPath = `records/${rec.id}`;
    try {
      await updateDoc(doc(db, 'records', rec.id), {
        status: 'archived',
        updatedAt: serverTimestamp(),
      });
      if (editingId === rec.id) {
        resetForm();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }

  async function handleDelete(rec: WorkspaceRecord) {
    if (!uid) return;
    const docPath = `records/${rec.id}`;
    try {
      await deleteDoc(doc(db, 'records', rec.id));
      if (editingId === rec.id) {
        resetForm();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  async function handleCreateStarterSamples() {
    if (!uid || seeding || records.length > 0) return;
    setSeeding(true);
    setFormError(null);
    try {
      await addDoc(collection(db, 'records'), {
        ownerId: uid,
        title: 'Named Firestore database configured',
        category: 'config',
        content:
          'Initialized getFirestore(app, firestoreDatabaseId) explicitly instead of falling back to (default), preventing offline and wrong-database permission denials.',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'records'), {
        ownerId: uid,
        title: 'Owner-scoped list query active',
        category: 'rule-fix',
        content:
          'Queries filter with where("ownerId", "==", uid) and only mount after onAuthStateChanged resolves, matching firestore.rules.',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'records');
    } finally {
      setSeeding(false);
    }
  }

  if (!authReady) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <div className="h-5 w-48 bg-slate-100 rounded animate-pulse" />
        <div className="h-4 w-72 bg-slate-100 rounded animate-pulse" />
        <div className="h-10 w-full bg-slate-100 rounded animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="max-w-xl">
          <h2 className="text-xl font-semibold text-slate-900">
            Sign in to test owner-scoped Firestore reads and writes
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Firestore rules block unauthenticated access by default, which is the most common cause of{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              Missing or insufficient permissions
            </code>
            . Sign in with Google to initialize your verified session and read or write your own records.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={signIn}
              disabled={authBusy}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Records Table */}
      <div className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Workspace Records</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {records.length} total · {activeCount} active · {archivedCount} archived
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter records..."
                aria-label="Filter records"
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md" role="group" aria-label="Status filter">
              {(['all', 'active', 'archived'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'active' ? 'Active' : 'Archived'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadError && (
          <div className="px-5 py-3 bg-red-50 border-b border-red-200 text-xs text-red-700">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3].map((row) => (
              <div key={row} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 w-56 bg-slate-100 rounded animate-pulse" />
                  <div className="h-3 w-80 bg-slate-100 rounded animate-pulse" />
                </div>
                <div className="h-4 w-20 bg-slate-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              {records.length === 0 ? 'No records in your workspace yet' : 'No matching records'}
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              {records.length === 0
                ? 'Create a record using the form on the right, or insert two starter entries to verify live Firestore writes.'
                : 'Adjust your search query or status filter to view other records.'}
            </p>
            {records.length === 0 && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleCreateStarterSamples}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{seeding ? 'Inserting...' : 'Insert Starter Notes'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredRecords.map((rec) => {
              const isArchived = rec.status === 'archived';
              return (
                <div
                  key={rec.id}
                  className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-slate-900 truncate">{rec.title}</h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {rec.content}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>{categoryLabel(rec.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isArchived ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>
                        {isArchived ? 'Archived (locked)' : 'Active'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Updated {formatTimestamp(rec.updatedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[11px] text-slate-400">{rec.id}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {!isArchived && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(rec)}
                          title="Edit record"
                          aria-label={`Edit ${rec.title}`}
                          className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleArchive(rec)}
                          title="Archive and lock record"
                          aria-label={`Archive ${rec.title}`}
                          className="p-2 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDelete(rec)}
                      title="Delete record"
                      aria-label={`Delete ${rec.title}`}
                      className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Create / Edit Form */}
      <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            {editingId ? 'Edit Active Record' : 'New Workspace Record'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="record-title" className="block text-xs font-medium text-slate-700">
              Title
            </label>
            <input
              id="record-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={VALIDATION_LIMITS.TITLE_MAX_LENGTH}
              placeholder="e.g. Verified owner query filter"
              className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
            />
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums text-right">
              {title.length}/{VALIDATION_LIMITS.TITLE_MAX_LENGTH}
            </p>
          </div>

          <div>
            <label htmlFor="record-category" className="block text-xs font-medium text-slate-700">
              Category
            </label>
            <select
              id="record-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as RecordCategory)}
              className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700"
            >
              {RECORD_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="record-content" className="block text-xs font-medium text-slate-700">
              Content
            </label>
            <textarea
              id="record-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={VALIDATION_LIMITS.CONTENT_MAX_LENGTH}
              placeholder="Document a rule fix, schema note, or audit check..."
              className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 resize-y"
            />
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums text-right">
              {content.length}/{VALIDATION_LIMITS.CONTENT_MAX_LENGTH}
            </p>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
