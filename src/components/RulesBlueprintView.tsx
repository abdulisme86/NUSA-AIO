import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import blueprintJson from '../../firebase-blueprint.json';

const DEPLOYED_RULES_TEXT = `rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function incoming() { return request.resource.data; }
    function existing() { return resource.data; }
    function isSignedIn() { return request.auth != null; }
    function isVerifiedUser() { return isSignedIn() && request.auth.token.email_verified == true; }
    function isOwner(userId) { return isSignedIn() && request.auth.uid == userId; }

    match /users/{userId} {
      allow get: if isValidId(userId) && isOwner(userId);
      allow list: if false;
      allow create: if isVerifiedUser()
        && isValidId(userId)
        && isOwner(userId)
        && isValidUserProfile(incoming(), userId)
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isVerifiedUser()
        && isValidId(userId)
        && isOwner(userId)
        && isValidUserProfile(incoming(), userId)
        && incoming().uid == existing().uid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly(['displayName', 'email', 'photoUrl', 'updatedAt']);
      allow delete: if isVerifiedUser() && isValidId(userId) && isOwner(userId);
    }

    match /records/{recordId} {
      allow get: if isSignedIn() && isValidId(recordId) && existing().ownerId == request.auth.uid;
      allow list: if isSignedIn() && existing().ownerId == request.auth.uid;
      allow create: if isVerifiedUser()
        && isValidId(recordId)
        && isValidWorkspaceRecord(incoming())
        && incoming().status == 'active'
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isVerifiedUser()
        && isValidId(recordId)
        && isValidWorkspaceRecord(incoming())
        && existing().ownerId == request.auth.uid
        && existing().status != 'archived'
        && incoming().ownerId == existing().ownerId
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          (incoming().status == 'active' && incoming().diff(existing()).affectedKeys().hasOnly(['title', 'category', 'content', 'updatedAt'])) ||
          (incoming().status == 'archived' && incoming().diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt']))
        );
      allow delete: if isVerifiedUser() && isValidId(recordId) && existing().ownerId == request.auth.uid;
    }
  }
}`;

export function RulesBlueprintView() {
  const [copied, setCopied] = useState<'rules' | 'blueprint' | null>(null);
  const formattedBlueprint = JSON.stringify(blueprintJson, null, 2);

  async function copyText(kind: 'rules' | 'blueprint', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Deployed firestore.rules</h2>
            <p className="text-xs text-slate-500">Hardened owner-scoped rules verified by ESLint</p>
          </div>
          <button
            type="button"
            onClick={() => void copyText('rules', DEPLOYED_RULES_TEXT)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied === 'rules' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied === 'rules' ? 'Copied' : 'Copy Rules'}</span>
          </button>
        </div>
        <pre className="p-4 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto leading-relaxed max-h-[540px]">
          {DEPLOYED_RULES_TEXT}
        </pre>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Data Blueprint (firebase-blueprint.json)</h2>
            <p className="text-xs text-slate-500">Synchronized entity bounds and collection paths</p>
          </div>
          <button
            type="button"
            onClick={() => void copyText('blueprint', formattedBlueprint)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied === 'blueprint' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied === 'blueprint' ? 'Copied' : 'Copy Schema'}</span>
          </button>
        </div>
        <pre className="p-4 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto leading-relaxed max-h-[540px]">
          {formattedBlueprint}
        </pre>
      </div>
    </div>
  );
}
