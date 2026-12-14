import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  MessageCircleQuestion,
  Send,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';

const QUICK_PROMPTS = [
  'Explain React useEffect in 3 simple steps',
  'Help me plan a 60-minute study session',
  'How do SkillSwap credits & refunds work?',
];

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash',
  'gemma-3-27b-it',
];

function isRetryableModelError(status, message) {
  if (status === 404 || status === 429 || status === 500 || status === 503) return true;
  return /high demand|overloaded|unavailable|no longer available|not found|deprecated|quota/i.test(
    message || ''
  );
}

export function GeminiChatbox() {
  const {
    selectedMember,
    bookings,
    offers,
    geminiApiKey,
    setGeminiApiKey,
    geminiModel,
    setGeminiModel,
  } = useStore();
  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi ${selectedMember.name.split(' ')[0]}! I'm your Gemini AI Doubt Solver. Ask me any coding, math, design, study, or SkillSwap question!`,
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    setKeyDraft(geminiApiKey);
  }, [geminiApiKey]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (questionText) => {
    const prompt = (questionText ?? input).trim();
    if (!prompt || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (questionText === undefined) setInput('');

    if (!geminiApiKey) {
      setShowSettings(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: 'Please add your Gemini API key above (from Google AI Studio) and click Save Key to ask Gemini live questions.',
        },
      ]);
      return;
    }

    setLoading(true);
    try {
      const activeBookedCount = bookings.filter(
        (b) => b.learnerId === selectedMember.id && b.status === 'Booked'
      ).length;

      const systemContext = [
        'You are the SkillSwap AI Doubt Solver helping a peer learner/mentor.',
        `Active learner: ${selectedMember.name} (Balance: ${selectedMember.balance} credits, Active bookings: ${activeBookedCount}/3, Skills: ${selectedMember.skills || 'general'}).`,
        `SkillSwap catalog has ${offers.length} peer offers. Rules: 10 starting credits, max 3 active bookings, >=2h cancel gives 100% refund, <2h gives 50% rounded down, mentors earn credits on completion.`,
        'Answer any academic, coding, career, or SkillSwap question clearly and concisely.',
      ].join(' ');

      const historyContents = messages
        .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant'))
        .slice(-8)
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text }],
        }));

      historyContents.push({
        role: 'user',
        parts: [{ text: prompt }],
      });

      const callModel = async (modelId) => {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          modelId
        )}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

        const isGemma = modelId.toLowerCase().startsWith('gemma');
        const payloadContents = isGemma
          ? [
              {
                role: 'user',
                parts: [{ text: `Context: ${systemContext}\n\nQuestion: ${prompt}` }],
              },
            ]
          : historyContents;

        const body = isGemma
          ? { contents: payloadContents }
          : {
              systemInstruction: { parts: [{ text: systemContext }] },
              contents: payloadContents,
            };

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        const data = await response.json();
        return { response, data };
      };

      let activeModel = geminiModel;
      let { response, data } = await callModel(activeModel);

      // If current model hits high demand (503) or deprecation (404), discover & try fallback models
      if (
        !response.ok &&
        isRetryableModelError(response.status, data?.error?.message)
      ) {
        let discovered = [];
        try {
          const listRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
              geminiApiKey
            )}`
          );
          if (listRes.ok) {
            const listJson = await listRes.json();
            discovered = (listJson.models || [])
              .filter(
                (m) =>
                  Array.isArray(m.supportedGenerationMethods) &&
                  m.supportedGenerationMethods.includes('generateContent')
              )
              .map((m) => String(m.name || '').replace(/^models\//, ''))
              .filter((id) => /(gemini|gemma)/i.test(id) && !/embedding|tts|image|audio/i.test(id));
          }
        } catch {
          // Ignore discovery error and rely on static fallback list
        }

        const candidates = Array.from(
          new Set([...FALLBACK_MODELS, ...discovered])
        ).filter((m) => m !== activeModel);

        for (const candidate of candidates.slice(0, 6)) {
          const attempt = await callModel(candidate);
          response = attempt.response;
          data = attempt.data;
          if (response.ok) {
            activeModel = candidate;
            setGeminiModel(candidate);
            break;
          }
          if (!isRetryableModelError(response.status, data?.error?.message)) {
            break;
          }
        }
      }

      if (!response.ok) {
        const errMsg =
          data?.error?.message || `Gemini API returned HTTP ${response.status}`;
        throw new Error(errMsg);
      }

      const replyText =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('\n')
          .trim() || 'No response text returned by Gemini.';

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: replyText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          retryPrompt: prompt,
          text: `Gemini error: ${err instanceof Error ? err.message : String(err)}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        whileTap={reduceMotion ? undefined : { scale: 0.94 }}
        onClick={() => setIsOpen((o) => !o)}
        aria-label={isOpen ? 'Close Gemini AI Chatbox' : 'Open Gemini AI Doubt Chatbox'}
        className="fixed bottom-20 md:bottom-5 right-4 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/30 hover:brightness-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {isOpen ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageCircleQuestion className="w-5 h-5" aria-hidden="true" />
        )}
        <span>{isOpen ? 'Close AI' : 'Ask Gemini AI'}</span>
        {!isOpen && !geminiApiKey && (
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
        )}
      </motion.button>

      {/* Chatbox Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="Gemini AI Doubt Solver Chatbox"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }
            }
            animate={
              reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-36 md:bottom-20 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[75vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm">
                    Gemini AI Doubt Solver
                  </div>
                  <div className="text-[11px] text-white/85 flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        geminiApiKey ? 'bg-emerald-300' : 'bg-amber-300'
                      }`}
                    />
                    <span>
                      {geminiApiKey ? `Connected (${geminiModel})` : 'API key required'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowSettings((s) => !s)}
                  aria-label="Toggle Gemini API Key settings"
                  title="Gemini API Key"
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMessages([
                      {
                        id: 'welcome',
                        role: 'assistant',
                        text: `Chat cleared! Ask me any doubt or question, ${selectedMember.name.split(' ')[0]}.`,
                      },
                    ])
                  }
                  aria-label="Clear chat messages"
                  title="Clear chat"
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbox"
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* API Key Bar (expanded when missing or toggled) */}
            {(showSettings || !geminiApiKey) && (
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
                    Gemini API Key
                  </span>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 underline"
                  >
                    Get free key
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={keyDraft}
                      onChange={(e) => setKeyDraft(e.target.value)}
                      placeholder="AIza..."
                      aria-label="Gemini API Key"
                      className="w-full pl-2.5 pr-8 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((s) => !s)}
                      aria-label={showKey ? 'Hide key' : 'Show key'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showKey ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGeminiApiKey(keyDraft);
                      if (keyDraft.trim()) setShowSettings(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
                  >
                    Save
                  </button>
                </div>
                {showSettings && (
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Model:</span>
                    <select
                      value={geminiModel}
                      onChange={(e) => setGeminiModel(e.target.value)}
                      aria-label="Gemini Model"
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Recommended)</option>
                      <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                      <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite</option>
                      <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                      <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                      <option value="gemma-3-27b-it">gemma-3-27b-it</option>
                      {![
                        'gemini-3.5-flash-lite',
                        'gemini-3.5-flash',
                        'gemini-2.5-flash-lite',
                        'gemini-2.5-pro',
                        'gemini-2.0-flash',
                        'gemma-3-27b-it',
                      ].includes(geminiModel) && (
                        <option value={geminiModel}>{geminiModel}</option>
                      )}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : m.role === 'error'
                        ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    {m.role === 'error' && (
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Notice</span>
                      </div>
                    )}
                    <div>{m.text}</div>
                    {m.role === 'error' && m.retryPrompt && (
                      <button
                        type="button"
                        onClick={() => sendMessage(m.retryPrompt)}
                        disabled={loading}
                        className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors"
                      >
                        Retry Question
                      </button>
                    )}
                    {m.role === 'assistant' && m.id !== 'welcome' && (
                      <button
                        type="button"
                        onClick={() => handleCopy(m.id, m.text)}
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                    Thinking with {geminiModel}...
                  </div>
                </div>
              )}

              {/* Quick Suggestions */}
              {messages.length <= 2 && !loading && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400">
                    Try asking:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask any question or doubt..."
                aria-label="Ask any question or doubt"
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send question"
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
