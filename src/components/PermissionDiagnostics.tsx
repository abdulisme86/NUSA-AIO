import React, { useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { CheckCircle2, Play, ShieldAlert, XCircle } from 'lucide-react';
import { activeFirebaseConfig, db } from '../lib/firebase';
import { buildFirestoreErrorInfo, OperationType } from '../lib/firestore-errors';
import { useFirebase } from './FirebaseProvider';

type ProbeOutcome = 'idle' | 'pass' | 'fail';

interface ProbeResult {
  id: string;
  outcome: ProbeOutcome;
  observed: string;
  detail: string;
}

const ROOT_CAUSES = [
  {
    title: '01. Missing named firestoreDatabaseId',
    cause: 'Calling getFirestore(app) without firebaseConfig.firestoreDatabaseId targets "(default)", which does not exist or rejects requests.',
    fix: 'Always initialize with getFirestore(app, firebaseConfig.firestoreDatabaseId).',
  },
  {
    title: '02. Querying before Auth resolves',
    cause: 'Attaching onSnapshot or calling getDocs on mount when request.auth is still null triggers immediate PERMISSION_DENIED.',
    fix: 'Gate all Firestore reads behind authReady && user?.uid from onAuthStateChanged.',
  },
  {
    title: '03. Unscoped collection list queries',
    cause: 'Hardened rules reject blanket list queries (e.g. getDocs(collection(db, "records"))) to prevent cross-user scraping.',
    fix: 'Always include where("ownerId", "==", user.uid) and limit(...) in list queries.',
  },
  {
    title: '04. Client timestamps or extra shadow keys',
    cause: 'Sending new Date() instead of serverTimestamp(), or sending extra fields outside the blueprint allowlist, fails strict rule validation.',
    fix: 'Use serverTimestamp() for createdAt/updatedAt and validate payload keys against firebase-blueprint.json.',
  },
  {
    title: '05. Undeployed or catch-all-only rules',
    cause: 'Newly provisioned Firestore databases deny all traffic by default until firestore.rules is deployed.',
    fix: 'Deploy validated rules with DeployRules after verifying with @firebase/eslint-plugin-security-rules.',
  },
];

export function PermissionDiagnostics() {
  const { user, signIn, authBusy } = useFirebase();
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Record<string, ProbeResult>>({});

  async function runProbes() {
    if (!user) return;
    setRunning(true);
    const nextResults: Record<string, ProbeResult> = {};

    // Probe 1: Valid owner-scoped query (expects ALLOWED)
    try {
      const q = query(
        collection(db, 'records'),
        where('ownerId', '==', user.uid),
        limit(5)
      );
      const snap = await getDocs(q);
      nextResults.scopedRead = {
        id: 'scopedRead',
        outcome: 'pass',
        observed: 'ALLOWED',
        detail: `Returned ${snap.size} owner-scoped document(s) cleanly.`,
      };
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'records');
      nextResults.scopedRead = {
        id: 'scopedRead',
        outcome: 'fail',
        observed: 'DENIED',
        detail: info.error,
      };
    }

    // Probe 2: Unscoped list query (expects PERMISSION_DENIED)
    try {
      const q = query(collection(db, 'records'), limit(5));
      await getDocs(q);
      nextResults.unscopedList = {
        id: 'unscopedList',
        outcome: 'fail',
        observed: 'ALLOWED (UNSAFE)',
        detail: 'Unscoped collection list was unexpectedly permitted.',
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const isDenied = msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient');
      nextResults.unscopedList = {
        id: 'unscopedList',
        outcome: isDenied ? 'pass' : 'fail',
        observed: isDenied ? 'BLOCKED AS EXPECTED' : 'ERROR',
        detail: msg,
      };
    }

    // Probe 3: Cross-owner PII document read (expects PERMISSION_DENIED)
    try {
      await getDoc(doc(db, 'users', 'unauthorized_other_user_probe'));
      nextResults.crossOwnerUser = {
        id: 'crossOwnerUser',
        outcome: 'fail',
        observed: 'ALLOWED (UNSAFE)',
        detail: 'Cross-user /users/{uid} read was unexpectedly permitted.',
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const isDenied = msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient');
      nextResults.crossOwnerUser = {
        id: 'crossOwnerUser',
        outcome: isDenied ? 'pass' : 'fail',
        observed: isDenied ? 'BLOCKED AS EXPECTED' : 'ERROR',
        detail: msg,
      };
    }

    // Probe 4: Shadow field write test (expects PERMISSION_DENIED)
    try {
      await addDoc(collection(db, 'records'), {
        ownerId: user.uid,
        title: 'Probe Shadow Write',
        category: 'audit',
        content: 'Should be rejected due to extra isAdmin field.',
        status: 'active',
        isAdmin: true,
      });
      nextResults.shadowWrite = {
        id: 'shadowWrite',
        outcome: 'fail',
        observed: 'ALLOWED (UNSAFE)',
        detail: 'Shadow field write was unexpectedly permitted.',
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const isDenied = msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient');
      nextResults.shadowWrite = {
        id: 'shadowWrite',
        outcome: isDenied ? 'pass' : 'fail',
        observed: isDenied ? 'BLOCKED AS EXPECTED' : 'ERROR',
        detail: msg,
      };
    }

    setResults(nextResults);
    setRunning(false);
  }

  const probeDefinitions = [
    {
      id: 'scopedRead',
      name: 'Owner-Scoped Query (where ownerId == uid)',
      expected: 'Should succeed for signed-in owner',
    },
    {
      id: 'unscopedList',
      name: 'Unscoped Collection Scrape (no where clause)',
      expected: 'Should return PERMISSION_DENIED',
    },
    {
      id: 'crossOwnerUser',
      name: 'Cross-Owner PII Read (/users/other_uid)',
      expected: 'Should return PERMISSION_DENIED',
    },
    {
      id: 'shadowWrite',
      name: 'Shadow Field & Missing Server Timestamp Write',
      expected: 'Should return PERMISSION_DENIED',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live Rule Verification Probes */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Live Firestore Permission Probes</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">
              {activeFirebaseConfig.projectId} · db:{activeFirebaseConfig.firestoreDatabaseId}
            </p>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => void runProbes()}
              disabled={running}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{running ? 'Running Probes...' : 'Run Live Verification'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={signIn}
              disabled={authBusy}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Sign in to Run Probes'}
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-200">
          {probeDefinitions.map((probe) => {
            const res = results[probe.id];
            return (
              <div key={probe.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{probe.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{probe.expected}</p>
                  {res?.detail && (
                    <p className="mt-1 text-xs font-mono text-slate-600 break-all">{res.detail}</p>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
                  {!res ? (
                    <span className="text-slate-400">Not run</span>
                  ) : res.outcome === 'pass' ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{res.observed}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-red-700">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{res.observed}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Root Cause Reference */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">
            Why Firestore Returns PERMISSION_DENIED &amp; How It Is Fixed
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          {ROOT_CAUSES.map((item) => (
            <div key={item.title} className="px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-4">
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              </div>
              <div className="lg:col-span-4">
                <p className="text-xs text-slate-600 leading-relaxed">{item.cause}</p>
              </div>
              <div className="lg:col-span-4">
                <p className="text-xs font-medium text-slate-800 leading-relaxed">{item.fix}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
