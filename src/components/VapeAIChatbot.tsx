import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, Loader2 } from 'lucide-react';
import { Product } from '../types';

interface VapeAIChatbotProps {
  products: Product[];
  storeName: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Best fruity ice nic salt?',
  'Beginner pod under ৳3000?',
  'Sweet tobacco flavor?',
  'High puff disposable?'
];

export const VapeAIChatbot: React.FC<VapeAIChatbotProps> = ({ products, storeName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hi! I'm the ${storeName} AI Concierge. Tell me what flavor profile, nicotine strength, or device budget you're looking for!`
    }
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isOpen]);

  const catalogSummary = useMemo(() => {
    return products
      .filter((p) => p.inStock)
      .slice(0, 80)
      .map((p) => {
        const details = [
          p.flavorProfile,
          p.strengthOptions?.join('/'),
          p.puffCount ? `${p.puffCount} puffs` : '',
          p.compatibleSeries?.join(', ')
        ]
          .filter(Boolean)
          .join(' | ');
        return `- ${p.brand} ${p.name} [${p.category}] ৳${p.price}${details ? ` (${details})` : ''}`;
      })
      .join('\n');
  }, [products]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'customer-chat',
          storeName,
          catalogSummary,
          messages: nextMessages
        })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.ok ? data.reply : data.error || 'Could not reach AI right now.'
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error. Please try again or message us on WhatsApp.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Obsidian & Champagne Gold Floating Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-4 sm:bottom-24 sm:right-6 z-40 px-4 py-2.5 rounded-full bg-[#12110E]/92 backdrop-blur-xl border border-[#E5B85B]/55 hover:border-[#F5D38E] text-[#F5D38E] font-extrabold text-xs shadow-[0_8px_30px_rgba(0,0,0,0.65),0_0_20px_rgba(229,184,91,0.22)] flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5B85B]" />
          <span>AI Flavor Finder</span>
        </button>
      )}

      {/* Luxury Frosted Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-20 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-96 h-[490px] max-h-[75vh] bg-[#0D0D10]/96 backdrop-blur-2xl border border-[#E5B85B]/30 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden text-white">
          <div className="bg-gradient-to-r from-[#16130D] via-[#111114] to-[#16130D] px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#E5B85B]/15 border border-[#E5B85B]/35 flex items-center justify-center text-[#F3D28B]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black tracking-wide text-white">{storeName} AI</h4>
                <p className="text-[10px] font-semibold text-[#E5B85B]">
                  Flavor & Device Concierge
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Close AI Flavor Finder"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-[#F2CA7B] to-[#C78F2F] text-black font-bold rounded-br-sm shadow-md'
                      : 'bg-white/[0.06] border border-white/[0.08] text-neutral-100 rounded-bl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/[0.06] border border-white/[0.08] text-[#F3D28B] rounded-2xl px-3.5 py-2 flex items-center gap-2 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Finding best matches...</span>
                </div>
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="px-3.5 pb-2.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-[#E5B85B]/15 border border-white/10 hover:border-[#E5B85B]/40 text-[10px] text-[#F3D28B] font-semibold transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-3 bg-[#09090B] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about flavors, pods, coils..."
              className="flex-1 bg-white/[0.05] border border-white/10 rounded-full px-4 py-2.5 text-xs text-white placeholder-neutral-400 focus:outline-none focus:border-[#E5B85B]/60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-9 w-9 rounded-full bg-gradient-to-r from-[#F2CA7B] to-[#C78F2F] hover:brightness-110 text-black flex items-center justify-center disabled:opacity-40 cursor-pointer flex-shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
