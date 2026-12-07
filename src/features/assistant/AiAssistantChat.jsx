import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bot, X, Send, Sparkles, Database, ExternalLink, Globe, Cpu } from 'lucide-react';
import api from '../../services/api';

const DEFAULT_MODELS = [
  { name: 'command-a-03-2025', displayName: 'Command A' },
  { name: 'command-r-plus-08-2024', displayName: 'Command R+ 08-2024' },
  { name: 'command-r-08-2024', displayName: 'Command R 08-2024' },
  { name: 'command-r-plus', displayName: 'Command R+' },
  { name: 'command-r', displayName: 'Command R' },
  { name: 'command-r7b-12-2024', displayName: 'Command R7B 12-2024' },
  { name: 'command-r7b-arabic-02-2025', displayName: 'Command R7B Arabic 02-2025' },
];

const QUICK_PROMPTS = [
  'Best veg dishes under ₹200',
  'Signature smash burgers',
  'Spicy chicken biryani & curries',
  'Delivery time & free shipping policy',
];

const HF_SPACE_URL = 'https://coherelabs-c4ai-command.hf.space';
const LOCAL_DOCKER_URL = 'http://localhost:7860';

export const AiAssistantChat = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState('rag'); // 'rag' | 'space'
  const [spaceTarget, setSpaceTarget] = useState('hf'); // 'hf' | 'docker'
  const [models, setModels] = useState(DEFAULT_MODELS);
  const [selectedModel, setSelectedModel] = useState('command-a-03-2025');
  const [ragStatus, setRagStatus] = useState('local-rag');
  const [msg, setMsg] = useState('');
  const [history, setHistory] = useState([
    {
      from: 'assistant',
      text: 'Hi! I am Zaika AI powered by RAG over our live 290+ item menu and Cohere Command models. Ask me for dish recommendations, prices, veg/non-veg options, or delivery info.',
      sources: [],
      ragMode: null,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    api
      .get('/api/assistant/models')
      .then((res) => {
        const d = res.data?.data;
        if (d?.models?.length) setModels(d.models);
        if (d?.defaultModel) setSelectedModel(d.defaultModel);
        if (d?.ragMode) setRagStatus(d.ragMode);
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading, activeTab]);

  const send = async (overrideText) => {
    const userMsg = (overrideText ?? msg).trim();
    if (!userMsg || loading) return;

    setHistory((prev) => [...prev, { from: 'user', text: userMsg }]);
    if (!overrideText) setMsg('');
    setLoading(true);

    try {
      const res = await api.post('/api/assistant/query', {
        query: userMsg,
        model: selectedModel,
      });
      const payload = res.data?.data;
      const reply = payload?.reply || 'I could not generate an answer right now.';
      if (payload?.ragMode) setRagStatus(payload.ragMode);

      setHistory((prev) => [
        ...prev,
        {
          from: 'assistant',
          text: reply,
          sources: payload?.sources || [],
          ragMode: payload?.ragMode || 'local-rag',
          model: payload?.model || selectedModel,
        },
      ]);
    } catch {
      setHistory((prev) => [
        ...prev,
        {
          from: 'assistant',
          text: 'Unable to reach Zaika AI right now. Please make sure the backend server is running on port 8082.',
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const iframeSrc = spaceTarget === 'docker' ? LOCAL_DOCKER_URL : HF_SPACE_URL;

  return createPortal(
    <div
      className="fixed inset-0 bg-[#1a0a06]/70 backdrop-blur-sm flex items-center justify-center z-[9999] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-[#fdf8f3] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 rounded-2xl shadow-2xl w-full ${
          activeTab === 'space' ? 'max-w-4xl h-[86vh]' : 'max-w-xl h-[82vh]'
        } flex flex-col overflow-hidden transition-all`}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1a0a06]/10 dark:border-white/10 bg-white/90 dark:bg-[#24100c] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#d62828] text-white flex items-center justify-center shadow-sm flex-shrink-0">
              <Bot size={18} />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD] leading-tight truncate">
                Zaika AI &amp; Cohere Command
              </h3>
              <p className="text-[11px] text-[#6b4c3b] dark:text-[#F5E3CD]/65 flex items-center gap-1 truncate">
                <Database size={11} className="flex-shrink-0" />
                {ragStatus === 'cohere-rag' ? 'Cohere Command RAG Active' : 'Live Menu RAG Grounding'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="hidden sm:flex items-center rounded-full bg-[#1a0a06]/5 dark:bg-white/10 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('rag')}
                className={`px-3 py-1 rounded-full transition-colors flex items-center gap-1 ${
                  activeTab === 'rag'
                    ? 'bg-[#d62828] text-white shadow-sm'
                    : 'text-[#6b4c3b] dark:text-[#F5E3CD]/75 hover:text-[#1a0a06]'
                }`}
              >
                <Sparkles size={12} /> Menu RAG
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('space')}
                className={`px-3 py-1 rounded-full transition-colors flex items-center gap-1 ${
                  activeTab === 'space'
                    ? 'bg-[#10a37f] text-white shadow-sm'
                    : 'text-[#6b4c3b] dark:text-[#F5E3CD]/75 hover:text-[#1a0a06]'
                }`}
              >
                <Globe size={12} /> Cohere Space
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI assistant"
              title="Close (Esc)"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#d62828] hover:bg-[#1a0a06] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer flex-shrink-0"
            >
              <X size={16} strokeWidth={2.5} />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="sm:hidden px-4 py-2 border-b border-[#1a0a06]/10 dark:border-white/10 bg-[#f6ece2]/70 dark:bg-[#200d09] flex items-center gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('rag')}
            className={`flex-1 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'rag'
                ? 'bg-[#d62828] text-white shadow-sm'
                : 'bg-white dark:bg-[#2d140f] text-[#6b4c3b] dark:text-[#F5E3CD]/75'
            }`}
          >
            <Sparkles size={12} /> Menu RAG
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('space')}
            className={`flex-1 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'space'
                ? 'bg-[#10a37f] text-white shadow-sm'
                : 'bg-white dark:bg-[#2d140f] text-[#6b4c3b] dark:text-[#F5E3CD]/75'
            }`}
          >
            <Globe size={12} /> Cohere Space
          </button>
        </div>

        {activeTab === 'rag' ? (
          <>
            {/* Model selector & quick prompts */}
            <div className="px-4 py-2.5 border-b border-[#1a0a06]/10 dark:border-white/10 bg-[#f6ece2]/70 dark:bg-[#200d09] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1a0a06] dark:text-[#F5E3CD]">
                <Cpu size={13} className="text-[#d62828]" />
                <span>Model:</span>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#2d140f] border border-[#1a0a06]/15 dark:border-white/15 text-xs font-semibold text-[#1a0a06] dark:text-[#F5E3CD] focus:outline-none"
                >
                  {models.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.displayName} ({m.name})
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[11px] font-medium text-[#8b6a5a] dark:text-[#F5E3CD]/60">
                TF-IDF + Cosine RAG
              </span>
            </div>

            {/* Chat Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {history.map((h, i) => (
                <div key={i} className={`flex flex-col ${h.from === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      h.from === 'user'
                        ? 'bg-[#d62828] text-white rounded-br-sm'
                        : 'bg-white dark:bg-[#24100c] text-[#1a0a06] dark:text-[#F5E3CD] border border-[#1a0a06]/10 dark:border-white/10 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {h.text}

                    {h.sources && h.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#1a0a06]/10 dark:border-white/10">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8b6a5a] dark:text-[#F5E3CD]/60 mb-1.5">
                          Retrieved RAG Sources ({h.ragMode === 'cohere-rag' ? `Cohere · ${h.model}` : 'Local Menu Index'})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {h.sources.map((src, sIdx) => (
                            <span
                              key={sIdx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5E3CD]/80 dark:bg-[#1a0a06] text-[#1a0a06] dark:text-[#F5E3CD] border border-[#1a0a06]/10 dark:border-white/15"
                            >
                              <span>{src.title}</span>
                              {src.price != null && <span className="text-[#d62828] dark:text-[#FFD750]">₹{src.price}</span>}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start">
                  <div className="bg-white dark:bg-[#24100c] border border-[#1a0a06]/10 dark:border-white/10 rounded-2xl px-3.5 py-2 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70">
                    Retrieving menu context &amp; generating response...
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t border-[#1a0a06]/5 dark:border-white/5 bg-white/40 dark:bg-[#24100c]/40">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-[#2a120d] border border-[#1a0a06]/12 dark:border-white/15 text-[#1a0a06] dark:text-[#F5E3CD] hover:border-[#d62828] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white dark:bg-[#24100c] border-t border-[#1a0a06]/10 dark:border-white/10 flex gap-2">
              <input
                type="text"
                className="flex-1 px-3.5 py-2 rounded-full bg-[#fdf8f3] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm text-[#1a0a06] dark:text-[#F5E3CD] placeholder:text-[#8b6a5a] focus:outline-none focus:border-[#d62828]"
                placeholder="Ask about dishes, veg options, prices, or delivery..."
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
              />
              <button
                type="button"
                onClick={() => send()}
                disabled={loading || !msg.trim()}
                className="px-4 py-2 rounded-full bg-[#d62828] hover:bg-[#1a0a06] disabled:opacity-45 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Send size={14} /> Send
              </button>
            </div>
          </>
        ) : (
          /* Cohere Command Hugging Face Space / Local Docker Iframe Tab */
          <div className="flex-1 flex flex-col bg-white dark:bg-[#140806]">
            <div className="px-4 py-2 border-b border-[#1a0a06]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#f6ece2]/70 dark:bg-[#200d09]">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#1a0a06] dark:text-[#F5E3CD]">Source:</span>
                <button
                  type="button"
                  onClick={() => setSpaceTarget('hf')}
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    spaceTarget === 'hf'
                      ? 'bg-[#10a37f] text-white'
                      : 'bg-white dark:bg-[#2d140f] text-[#6b4c3b] dark:text-[#F5E3CD]/75'
                  }`}
                >
                  Hugging Face Space
                </button>
                <button
                  type="button"
                  onClick={() => setSpaceTarget('docker')}
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    spaceTarget === 'docker'
                      ? 'bg-[#10a37f] text-white'
                      : 'bg-white dark:bg-[#2d140f] text-[#6b4c3b] dark:text-[#F5E3CD]/75'
                  }`}
                >
                  Local Docker (:7860)
                </button>
              </div>
              <a
                href={iframeSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#d62828] dark:text-[#FFD750] hover:underline"
              >
                Open Direct URL <ExternalLink size={12} />
              </a>
            </div>
            <iframe
              title="Cohere Command Models"
              src={iframeSrc}
              frameBorder="0"
              className="w-full flex-1 bg-white"
              allow="clipboard-write"
            />
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default AiAssistantChat;
