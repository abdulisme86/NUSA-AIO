import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageSquare, Send, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../../data/siteConfig';
import { MrPalapaMessageContent } from './MrPalapaMessageContent';

interface ChatMessage {
  id: string;
  sender: 'user' | 'palapa';
  text: string;
}

const SUGGESTED_QUESTIONS = [
  'What software does PALAPA build?',
  'How does PALAPA Workplace connect engineering and maintenance?',
  'What plans are available for Personal vs. Enterprise teams?',
];

export function MrPalapaWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'palapa',
      text: 'Hello, I am Mr. Palapa. Ask me about PALAPA industrial software modules, solutions, industries, or PALAPA Workplace.',
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, sending]);

  async function handleSend(textToSend?: string) {
    if (sending) return;
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/public/ask-mr-palapa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          history: historyPayload,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        throw new Error(data.error || 'Unable to get a response from Mr. Palapa.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`,
          sender: 'palapa',
          text: data.text!,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to Mr. Palapa.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-96 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden flex flex-col max-h-[75vh]"
          role="dialog"
          aria-label="Ask Mr. Palapa"
        >
          {/* Header */}
          <div className="bg-[#0B1F3A] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={SITE_CONFIG.assets.mrPalapaAvatar}
                alt="Mr. Palapa"
                className="w-10 h-10 object-cover object-top rounded-md shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-base font-semibold text-white truncate">Ask Mr. Palapa</p>
                <p className="text-xs text-cyan-200 truncate">{SITE_CONFIG.endorsement} · AI Assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Ask Mr. Palapa"
              className="p-1.5 text-slate-300 hover:text-white rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-md px-3.5 py-2.5 text-sm leading-[1.6] ${
                    msg.sender === 'user'
                      ? 'bg-[#0F4C81] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  <MrPalapaMessageContent text={msg.text} isUser={msg.sender === 'user'} />
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 text-sm text-slate-600">
                  Mr. Palapa is thinking...
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="pt-1 space-y-2">
              <p className="type-meta font-medium text-slate-500">Suggested questions:</p>
              <div className="flex flex-col gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={sending}
                    onClick={() => void handleSend(q)}
                    className="text-left text-sm leading-snug px-3 py-2 bg-white border border-slate-200 rounded hover:border-[#0F4C81] text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div ref={endRef} />
          </div>

          {/* Footer link to Workplace + Input */}
          <div className="border-t border-slate-200 bg-white p-3 space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                disabled={sending}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about PALAPA software..."
                aria-label="Message Mr. Palapa"
                className="flex-1 px-3 py-2 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C81] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="p-2.5 bg-[#0F4C81] text-white rounded-md hover:bg-[#0B1F3A] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="flex items-center justify-between type-meta text-slate-500">
              <span>Live AI Product Concierge</span>
              <Link
                to="/workplace/ask-mr-palapa"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 font-medium text-[#0F4C81] hover:underline"
              >
                <span>Open in Workplace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2.5 bg-[#0B1F3A] hover:bg-[#0F4C81] text-white pl-2 pr-4 py-2 rounded-lg shadow-lg border border-slate-700 transition-colors cursor-pointer"
      >
        <img
          src={SITE_CONFIG.assets.mrPalapaAvatar}
          alt="Mr. Palapa"
          className="w-9 h-9 object-cover object-top rounded shrink-0"
        />
        <span className="text-sm font-semibold tracking-wide whitespace-nowrap">Ask Mr. Palapa</span>
        <MessageSquare className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}
