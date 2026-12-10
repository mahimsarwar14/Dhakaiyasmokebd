import React, { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';

export const DeliveryCutoffBanner: React.FC = () => {
  const [text, setText] = useState<string>('');

  useEffect(() => {
    const update = () => {
      // Current time in Dhaka (UTC+6)
      const now = new Date();
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const dhaka = new Date(utcMs + 6 * 3600000);
      const hour = dhaka.getHours();
      const minute = dhaka.getMinutes();

      // Same-day dispatch cutoff: 4:00 PM (16:00)
      if (hour < 16) {
        const hrsLeft = 15 - hour;
        const minsLeft = 59 - minute;
        setText(
          `Order within ${hrsLeft > 0 ? `${hrsLeft}h ` : ''}${minsLeft}m for Same-Day Dhaka Delivery`
        );
      } else {
        setText('Orders placed now dispatch first thing tomorrow morning (10 AM)');
      }
    };

    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);

  if (!text) return null;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3">
      <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] sm:text-xs font-semibold text-center">
        <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>{text}</span>
      </div>
    </div>
  );
};
