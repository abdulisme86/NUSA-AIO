import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  History,
  MessageSquarePlus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  MrPalapaMessageContent,
  type UiCitation,
} from '../../components/shared/MrPalapaMessageContent';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import { NUSA_BRAND } from '../../data/nusaLandingData';
import { authFetch } from '../../lib/firebase';

interface ConversationSummary {
  id: number;
  title: string;
  contextModule: string;
  modelName: string;
  createdAt: string;
  updatedAt: string;
}

interface PersistedMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  citations: UiCitation[];
  totalTokens: number;
  modelName: string | null;
  createdAt: string;
}

interface UsageSummary {
  billingMonth: string;
  messagesUsed: number;
  monthlyMessageLimit: number;
  tokensUsed: number;
  planLabel: string;
}

const QUICK_PROMPTS = [
  'Summarize key operational checks we should confirm before launching a new cross-team project.',
  'Draft a concise vendor evaluation checklist covering compliance, pricing, and delivery timelines.',
  'Outline a structured executive briefing template for our monthly business review.',
];

export function WorkplaceAskMrPalapa() {
  const { activeWorkspace } = useWorkplaceAuth();
  const orgId = activeWorkspace?.organizationId;

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<PersistedMessage[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);

  const [loadingList, setLoadingList] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(
    async (convId: number) => {
      if (!orgId) return;
      setLoadingMessages(true);
      setChatError(null);
      try {
        const res = await authFetch(
          `/api/workspaces/${orgId}/conversations/${convId}/messages`,
        );
        const data = (await res.json()) as {
          messages?: PersistedMessage[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load messages.');
        }
        setMessages(data.messages ?? []);
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Unable to load messages.');
      } finally {
        setLoadingMessages(false);
      }
    },
    [orgId],
  );

  const loadWorkspaceChats = useCallback(async () => {
    if (!orgId) return;
    setLoadingList(true);
    setChatError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/conversations`);
      const data = (await res.json()) as {
        conversations?: ConversationSummary[];
        usage?: UsageSummary;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load chat sessions.');
      }
      const list = data.conversations ?? [];
      setConversations(list);
      if (data.usage) setUsage(data.usage);

      if (list.length > 0) {
        setActiveConvId(list[0].id);
        void loadMessages(list[0].id);
      } else {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to initialize Mr. Palapa.');
    } finally {
      setLoadingList(false);
    }
  }, [orgId, loadMessages]);

  useEffect(() => {
    void loadWorkspaceChats();
  }, [loadWorkspaceChats]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  async function createNewConversation(initialTitle = 'New Industrial Session'): Promise<number | null> {
    if (!orgId) return null;
    setChatError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/conversations`, {
        method: 'POST',
        body: JSON.stringify({
          title: initialTitle,
          contextModule: 'ask-mr-palapa',
        }),
      });
      const data = (await res.json()) as {
        conversation?: ConversationSummary;
        error?: string;
      };
      if (!res.ok || !data.conversation) {
        throw new Error(data.error || 'Could not start a new session.');
      }
      const created = data.conversation;
      setConversations((prev) => [created, ...prev]);
      setActiveConvId(created.id);
      setMessages([]);
      setMobileHistoryOpen(false);
      return created.id;
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Could not create conversation.');
      return null;
    }
  }

  async function handleDeleteConversation(convId: number) {
    if (!orgId) return;
    setChatError(null);
    try {
      const res = await authFetch(`/api/workspaces/${orgId}/conversations/${convId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not delete conversation.');
      }
      const remaining = conversations.filter((c) => c.id !== convId);
      setConversations(remaining);
      if (activeConvId === convId) {
        if (remaining.length > 0) {
          setActiveConvId(remaining[0].id);
          void loadMessages(remaining[0].id);
        } else {
          setActiveConvId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Could not delete conversation.');
    }
  }

  async function handleSendPrompt(overrideText?: string) {
    if (!orgId || sending) return;
    const text = (overrideText ?? prompt).trim();
    if (!text) return;

    setChatError(null);
    setSending(true);
    if (!overrideText) setPrompt('');

    try {
      let targetConvId = activeConvId;
      if (!targetConvId) {
        targetConvId = await createNewConversation('New Industrial Session');
        if (!targetConvId) {
          setSending(false);
          if (!overrideText) setPrompt(text);
          return;
        }
      }

      const res = await authFetch(
        `/api/workspaces/${orgId}/conversations/${targetConvId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ prompt: text }),
        },
      );
      const data = (await res.json()) as {
        conversation?: ConversationSummary;
        userMessage?: PersistedMessage;
        assistantMessage?: PersistedMessage;
        usage?: UsageSummary | null;
        error?: string;
      };

      if (!res.ok || !data.userMessage || !data.assistantMessage) {
        throw new Error(data.error || 'Unable to generate response.');
      }

      setMessages((prev) => [...prev, data.userMessage!, data.assistantMessage!]);
      if (data.conversation) {
        setConversations((prev) => {
          const others = prev.filter((c) => c.id !== data.conversation!.id);
          return [data.conversation!, ...others];
        });
      }
      if (data.usage) {
        setUsage(data.usage);
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to send message.');
      if (!overrideText) setPrompt(text);
    } finally {
      setSending(false);
    }
  }

  const quotaRemaining = usage
    ? Math.max(0, usage.monthlyMessageLimit - usage.messagesUsed)
    : null;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white border border-[#E3E8EF] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={NUSA_BRAND.logoOnly}
            alt="NUSA"
            className="h-10 w-auto object-contain shrink-0 mix-blend-multiply"
          />
          <div className="min-w-0">
            <h1 className="type-subsection-title text-[#101B2B]">AI Assistants</h1>
            <p className="type-meta text-[#5C6B7E] truncate">
              {activeWorkspace?.name} · {activeWorkspace?.workspacePersona}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {usage && (
            <div className="px-3 py-1.5 bg-slate-50 border border-[#E3E8EF] rounded-md text-xs sm:text-sm font-medium text-[#3A4859]">
              Monthly messages: <span className="font-mono font-semibold text-[#101B2B]">{usage.messagesUsed}/{usage.monthlyMessageLimit}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#3A4859] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
          >
            <History className="w-4 h-4" aria-hidden="true" />
            <span>Sessions ({conversations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => void createNewConversation()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-white bg-[#101B2B] hover:bg-[#1769C2] rounded-md cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {chatError && (
        <div
          role="alert"
          className="p-4 rounded-md border border-red-200 bg-red-50 text-red-800 type-body-sm flex items-start justify-between gap-3"
        >
          <span>{chatError}</span>
          <button
            type="button"
            onClick={() => setChatError(null)}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Desktop Sessions Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E3E8EF] flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#101B2B]">
              Saved Conversations
            </h2>
            <span className="type-meta text-[#5C6B7E]">{conversations.length}</span>
          </div>

          <div className="divide-y divide-[#F0F3F7] max-h-[380px] overflow-y-auto">
            {loadingList ? (
              <p className="p-4 type-body-sm text-[#5C6B7E]">Loading sessions...</p>
            ) : conversations.length === 0 ? (
              <p className="p-4 type-body-sm text-[#5C6B7E]">
                No conversations yet. Ask a question to start your first saved engineering thread.
              </p>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`px-4 py-3 flex items-start justify-between gap-2 transition-colors ${
                    activeConvId === conv.id ? 'bg-[#EAF2FC]/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConvId(conv.id);
                      void loadMessages(conv.id);
                    }}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#101B2B] truncate">{conv.title}</p>
                    <p className="type-meta text-[#5C6B7E] mt-0.5">
                      {new Date(conv.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteConversation(conv.id)}
                    aria-label={`Delete ${conv.title}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-[#E3E8EF] bg-slate-50 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6B7E]">
              Engineering Prompts
            </p>
            <div className="space-y-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSendPrompt(q)}
                  className="w-full text-left p-2.5 text-sm text-[#3A4859] bg-white hover:border-[#1769C2] border border-[#E3E8EF] rounded transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Chat Surface */}
        <section className="lg:col-span-8 bg-white border border-[#E3E8EF] rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 space-y-4 min-h-[360px] max-h-[540px] overflow-y-auto bg-slate-50">
            {loadingMessages ? (
              <p className="type-body text-[#5C6B7E]">Loading conversation history...</p>
            ) : messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="bg-white border border-[#E3E8EF] rounded-xl p-4 sm:p-5 space-y-2">
                  <p className="type-eyebrow text-[#1769C2]">NUSA AI ASSISTANTS</p>
                  <h2 className="type-card-title text-[#101B2B]">
                    Ask about operations, projects, research, or company documents
                  </h2>
                  <p className="type-body text-[#5C6B7E]">
                    Conversations are saved inside your organization account ({activeWorkspace?.name}) and scoped strictly to your authorized role.
                  </p>
                </div>

                <div className="lg:hidden space-y-2">
                  <p className="type-meta font-semibold text-[#5C6B7E]">Try a starter prompt:</p>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={sending}
                      onClick={() => void handleSendPrompt(q)}
                      className="w-full text-left p-3 text-sm text-[#3A4859] bg-white border border-[#E3E8EF] rounded-xl hover:border-[#1769C2] cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[92%] sm:max-w-[85%] rounded-md p-4 text-base sm:text-[0.9375rem] ${
                      msg.role === 'user'
                        ? 'bg-[#1769C2] text-white'
                        : 'bg-white border border-[#E3E8EF] text-slate-800'
                    }`}
                  >
                    <MrPalapaMessageContent text={msg.content} isUser={msg.role === 'user'} />

                    {msg.citations && msg.citations.length > 0 && (
                      <div
                        className={`mt-3 pt-2.5 border-t flex flex-wrap gap-2 text-xs ${
                          msg.role === 'user'
                            ? 'border-cyan-400/30 text-cyan-100'
                            : 'border-[#F0F3F7] text-[#5C6B7E]'
                        }`}
                      >
                        {msg.citations.map((c, ci) => (
                          <span
                            key={ci}
                            className={`font-mono ${
                              c.type === 'document' && msg.role === 'assistant'
                                ? 'px-2 py-0.5 bg-blue-50 text-[#1769C2] border border-[#C7DCF5] rounded'
                                : ''
                            }`}
                          >
                            {c.label} · {c.source}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E3E8EF] rounded-xl px-4 py-3 text-sm text-[#5C6B7E]">
                  NUSA AI Assistant is preparing a response...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendPrompt();
            }}
            className="p-3 sm:p-4 border-t border-[#E3E8EF] bg-white space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={prompt}
                disabled={sending || quotaRemaining === 0}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  quotaRemaining === 0
                    ? 'Monthly message quota reached'
                    : 'Ask about equipment reliability, standards, or troubleshooting...'
                }
                aria-label="NUSA AI Assistant input"
                className="flex-1 px-3 py-2.5 text-base sm:text-[0.9375rem] border border-[#E3E8EF] rounded-md focus:outline-none focus:border-[#1769C2] disabled:bg-slate-50"
              />
              <button
                type="submit"
                disabled={sending || !prompt.trim() || quotaRemaining === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#101B2B] disabled:opacity-50 rounded-md cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
              </button>
            </div>

            {quotaRemaining === 0 && (
              <p className="type-meta text-amber-700">
                Monthly AI limit reached for {usage?.planLabel}.{' '}
                <Link to="/app/settings" className="underline font-semibold">
                  View organization limits
                </Link>
                .
              </p>
            )}
          </form>
        </section>
      </div>

      {/* Mobile Saved Sessions Drawer */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Saved Conversations"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileHistoryOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-80 max-w-[88vw] bg-white h-full flex flex-col z-10 border-l border-[#E3E8EF]">
            <div className="px-4 h-14 border-b border-[#E3E8EF] flex items-center justify-between">
              <span className="font-display text-base font-semibold text-[#101B2B]">
                Saved Sessions
              </span>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Close sessions drawer"
                className="p-2 text-[#5C6B7E] hover:bg-slate-100 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#F0F3F7]">
              {conversations.length === 0 ? (
                <p className="p-4 type-body-sm text-[#5C6B7E]">No saved conversations yet.</p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`px-4 py-3 flex items-center justify-between gap-2 ${
                      activeConvId === conv.id ? 'bg-[#EAF2FC]/70' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveConvId(conv.id);
                        setMobileHistoryOpen(false);
                        void loadMessages(conv.id);
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="text-base font-medium text-[#101B2B] truncate">{conv.title}</p>
                      <p className="type-meta text-[#5C6B7E]">
                        {new Date(conv.updatedAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteConversation(conv.id)}
                      aria-label={`Delete ${conv.title}`}
                      className="p-2 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
