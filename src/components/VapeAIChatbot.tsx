import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Send, Bot } from 'lucide-react';
import { Product } from '../types';

interface VapeAIChatbotProps {
  products?: Product[];
  storeName?: string;
  isMobile?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export const VapeAIChatbot: React.FC<VapeAIChatbotProps> = ({
  products = [],
  storeName = 'Dhakaiya Smoke',
  isMobile
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [detectedMobile, setDetectedMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hi! I'm the ${storeName} AI Finder. Tell me what flavor, nicotine strength, pod kit, or coil you're looking for.`
    }
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof isMobile === 'boolean') return;
    const onResize = () => setDetectedMobile(window.innerWidth <= 767);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [isMobile]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (typeof document === 'undefined') return null;

  const mobileView = typeof isMobile === 'boolean' ? isMobile : detectedMobile;

  const findMatchingReply = (query: string): string => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return 'Ask me about any flavor, brand, pod device, or coil in stock!';
    }

    const matches = products
      .filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.flavorProfile || '').toLowerCase().includes(q) ||
          (Array.isArray(p.flavorNotes)
            ? p.flavorNotes.join(' ').toLowerCase().includes(q)
            : String(p.flavorNotes || '').toLowerCase().includes(q))
      )
      .slice(0, 4);

    if (matches.length === 0) {
      return `I didn't find an exact match for "${query}" in the current catalog. Try searching a brand (like King's Crest, UWELL, Voopoo, Bar Juice, Elfbar) or category (nicsalts, freebase, devices, coils).`;
    }

    const lines = matches.map(
      (p) => `• ${p.name} (${p.brand}) — ৳${(Number(p.price) || 0).toLocaleString()}`
    );
    return `Here are top matches for "${query}":\n${lines.join('\n')}`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed
    };
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: findMatchingReply(trimmed)
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return createPortal(
    <div
      id="ai-finder-floating-wrapper"
      style={{
        position: 'fixed',
        bottom: mobileView ? '134px' : '136px',
        right: mobileView ? '16px' : '24px',
        maxWidth: mobileView ? 'calc(100vw - 32px)' : undefined,
        zIndex: 99985,
        opacity: 1,
        filter: 'none'
      }}
      className="flex flex-col items-end gap-2.5"
    >
      {isOpen && (
        <div
          id="ai-finder-window"
          role="dialog"
          aria-label="AI Vape Finder"
          style={{
            opacity: 1,
            filter: 'none',
            maxHeight: mobileView ? 'calc(100dvh - 260px)' : '70dvh'
          }}
          className="w-[min(20rem,calc(100vw-2rem))] sm:w-96 rounded-2xl bg-neutral-900 border border-amber-500/40 shadow-2xl overflow-hidden text-neutral-100 flex flex-col mb-1"
        >
          <div className="px-4 py-3 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Bot className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white leading-tight">AI Product Finder</p>
                <p className="text-[10px] text-amber-300/80">
                  Instant flavor, device &amp; coil match
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Finder"
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-2.5 rounded-xl whitespace-pre-line leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-amber-500 text-black font-semibold ml-8'
                    : 'bg-neutral-950 border border-neutral-800 text-neutral-200 mr-6'
                }`}
              >
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 bg-neutral-950 border-t border-neutral-800 flex items-center gap-2 flex-shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search tobacco, mango ice, caliburn..."
              className="flex-1 min-w-0 bg-neutral-900 border border-neutral-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send to AI Finder"
              className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold cursor-pointer flex-shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        id="ai-finder-toggle-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle AI Product Finder"
        className="h-10 sm:h-11 px-3 sm:px-4 rounded-full bg-neutral-900 hover:bg-neutral-800 text-amber-300 border border-amber-500/40 shadow-2xl text-xs font-extrabold flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-transform active:scale-95 max-w-full"
      >
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 flex-shrink-0" aria-hidden="true" />
        <span className="truncate">AI Finder</span>
      </button>
    </div>,
    document.body
  );
};
