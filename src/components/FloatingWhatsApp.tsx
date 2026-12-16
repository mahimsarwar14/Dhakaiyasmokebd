import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { openExternalUrl } from '../utils/storage';

interface FloatingWhatsAppProps {
  phone?: string;
  config?: SiteLayoutConfig['floatingWhatsApp'];
  mobileBottomPx?: number;
  mobileRightPx?: number;
  scale?: number;
  isMobile?: boolean;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  phone = '8801810955688',
  config,
  mobileBottomPx,
  mobileRightPx,
  scale = 1,
  isMobile = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (config?.enabled === false || typeof document === 'undefined') return null;

  const cleanPhone = (phone || '8801810955688').replace(/\D/g, '');
  const safeMobileBottom =
    typeof mobileBottomPx === 'number' && Number.isFinite(mobileBottomPx)
      ? Math.max(88, mobileBottomPx)
      : 88;
  const safeMobileRight =
    typeof mobileRightPx === 'number' && Number.isFinite(mobileRightPx)
      ? Math.max(16, mobileRightPx)
      : 16;

  const bottomValue = isMobile ? `${safeMobileBottom}px` : '24px';
  const rightValue = isMobile ? `${safeMobileRight}px` : '24px';
  const safeScale =
    !isMobile && typeof scale === 'number' && Number.isFinite(scale) && scale > 0
      ? scale
      : 1;

  const quickMessages = [
    'Hi! Is this item available for same-day delivery in Dhaka?',
    'Can you recommend a pod device or salt nic for smooth throat hit?',
    'I want to verify authenticity / check current stock.'
  ];

  const sendWhatsApp = (textToSend: string) => {
    const finalText =
      textToSend.trim() ||
      'Assalamu Alaikum! I would like to inquire about products at Dhakaiya Smoke.';
    openExternalUrl(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(finalText)}`);
    setMessage('');
    setIsOpen(false);
  };

  return createPortal(
    <div
      id="floating-whatsapp-wrapper"
      style={{
        position: 'fixed',
        bottom: bottomValue,
        right: rightValue,
        maxWidth: isMobile ? `calc(100vw - ${safeMobileRight * 2}px)` : undefined,
        zIndex: 99980,
        transform: safeScale !== 1 ? `scale(${safeScale})` : 'none',
        transformOrigin: 'bottom right'
      }}
      className="flex flex-col items-end gap-2.5"
    >
      {isOpen && (
        <div
          id="floating-whatsapp-popover"
          role="dialog"
          aria-label="WhatsApp Quick Support"
          style={{ opacity: 1, filter: 'none' }}
          className="w-[min(20rem,calc(100vw-2rem))] sm:w-88 rounded-2xl bg-neutral-900 border border-emerald-500/40 shadow-2xl overflow-hidden text-neutral-100"
        >
          <div className="px-4 py-3 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white leading-tight">
                  {config?.title || 'WhatsApp Quick Chat'}
                </p>
                <p className="text-[10px] text-emerald-400 font-semibold">
                  Replies fast • Dhaka Same-Day
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp chat box"
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3.5 space-y-3">
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                Quick Prompts
              </span>
              <div className="space-y-1.5">
                {quickMessages.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendWhatsApp(q)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/40 text-[11px] text-neutral-200 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendWhatsApp(message);
              }}
              className="flex items-center gap-2 pt-1 border-t border-neutral-800"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 min-w-0 bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message on WhatsApp"
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold cursor-pointer flex-shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        id="floating-whatsapp-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Chat on WhatsApp"
        className="h-12 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-black text-xs shadow-2xl shadow-emerald-600/30 flex items-center gap-2 cursor-pointer transition-transform active:scale-95 max-w-full"
      >
        {isOpen ? (
          <X className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{config?.buttonText || 'WhatsApp'}</span>
      </button>
    </div>,
    document.body
  );
};
