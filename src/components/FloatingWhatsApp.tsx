import React, { useState } from 'react';
import { MessageCircle, X, Send, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { openExternalUrl } from '../utils/storage';

interface FloatingWhatsAppProps {
  config?: SiteLayoutConfig['floatingWhatsApp'];
  phone?: string;
  mobileBottomPx?: number;
  mobileRightPx?: number;
  scale?: number;
  isMobile?: boolean;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  config,
  phone = '8801712345678',
  mobileBottomPx = 144,
  mobileRightPx = 16,
  scale = 1,
  isMobile = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  if (config && !config.enabled) return null;

  const assistantName = config?.assistantName || 'Dhakaiya Smoke Assistant';
  const defaultMsg =
    config?.defaultMessage || 'Hi Dhakaiya Smoke! I would like to place an order.';
  const greeting =
    config?.greetingBody ||
    'Assalamu Alaikum! 👋 Welcome to Dhakaiya Smoke. How can we help you with your vape order today?';

  const quickMessages = [
    'Are Tokyo salts in stock for Dhaka delivery?',
    'I need replacement pods for Caliburn G3.',
    'Do you have Geek Bar Pulse 15,000 puffs?',
    'What is your bKash payment process?'
  ];

  const handleSend = (text: string) => {
    const messageToSend = text || customMsg || defaultMsg;
    openExternalUrl(`https://wa.me/${phone}?text=${encodeURIComponent(messageToSend)}`);
    setIsOpen(false);
    setCustomMsg('');
  };

  return (
    <div
      className="fixed right-4 md:bottom-6 md:right-6 z-40 transition-all duration-150"
      style={{
        ...(isMobile
          ? { bottom: `${mobileBottomPx}px`, right: `${mobileRightPx}px` }
          : {}),
        transform: `scale(${scale})`,
        transformOrigin: 'bottom right'
      }}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 max-w-sm rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden text-neutral-100"
          >
            {/* Header */}
            <div className="p-4 bg-emerald-600 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold leading-none">{assistantName}</h4>
                  <span className="text-[11px] text-emerald-100 flex items-center gap-1 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                    Online • Typically replies in 2 mins
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close WhatsApp chat assistant"
                className="p-1 rounded-lg bg-black/20 hover:bg-black/40 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-4 space-y-3 bg-neutral-950/80">
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 leading-relaxed">
                {greeting}
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Quick Questions:
                </span>
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.08,
                        delayChildren: 0.12
                      }
                    }
                  }}
                  className="flex flex-col gap-1.5"
                >
                  {quickMessages.map((q, idx) => (
                    <motion.button
                      key={idx}
                      type="button"
                      variants={{
                        hidden: { opacity: 0, y: 10, scale: 0.96 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          transition: {
                            type: 'spring',
                            stiffness: 380,
                            damping: 24
                          }
                        }
                      }}
                      whileHover={{ scale: 1.015, x: 3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSend(q)}
                      className="text-left p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/50 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer shadow-sm"
                    >
                      {q}
                    </motion.button>
                  ))}
                </motion.div>
              </div>

              {/* Custom input */}
              <div className="flex gap-2 pt-2 border-t border-neutral-800">
                <label htmlFor="whatsapp-custom-message-input" className="sr-only">
                  Type a message for WhatsApp
                </label>
                <input
                  id="whatsapp-custom-message-input"
                  type="text"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend(customMsg)}
                  placeholder="Type a message..."
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleSend(customMsg)}
                  aria-label="Send WhatsApp message"
                  className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Trigger Button */}
      <div className="relative group">
        {/* Desktop Hover Tooltip */}
        <div
          id="whatsapp-hover-tooltip"
          role="tooltip"
          className="hidden sm:block absolute bottom-full right-0 mb-2.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none transition-all duration-200 ease-out z-50 whitespace-nowrap"
        >
          <div className="bg-neutral-900 border border-neutral-700/80 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xl shadow-black/50 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Chat with us on WhatsApp</span>
          </div>
          {/* Tooltip Arrow */}
          <div className="w-2.5 h-2.5 bg-neutral-900 border-r border-b border-neutral-700/80 rotate-45 absolute -bottom-1.5 right-6" />
        </div>

        <motion.button
          type="button"
          id="floating-whatsapp-btn"
          aria-label="Open WhatsApp chat assistant"
          onClick={() => setIsOpen(!isOpen)}
          animate={{
            scale: [1, 1.05, 1],
            boxShadow: [
              '0 10px 25px -5px rgba(16, 185, 129, 0.3)',
              '0 15px 30px -5px rgba(16, 185, 129, 0.45)',
              '0 10px 25px -5px rgba(16, 185, 129, 0.3)'
            ]
          }}
          transition={{
            scale: {
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut'
            },
            boxShadow: {
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut'
            }
          }}
          whileHover={{
            scale: 1.1,
            boxShadow: '0 20px 35px -8px rgba(16, 185, 129, 0.6)'
          }}
          whileTap={{ scale: 0.95 }}
          className="relative flex items-center gap-2 p-3.5 sm:px-4 sm:py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold shadow-xl shadow-emerald-500/25 transition-colors duration-200 cursor-pointer"
        >
          <MessageCircle className="w-6 h-6 text-black fill-black" aria-hidden="true" />
          <span className="hidden sm:inline text-xs font-black tracking-wide">
            WhatsApp Order
          </span>
          {/* Pulse indicator */}
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 border-2 border-neutral-950" />
          </span>
        </motion.button>
      </div>
    </div>
  );
};
