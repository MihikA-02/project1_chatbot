import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, ServerOff, WifiOff } from 'lucide-react';

/** Surfaces offline / backend-down / missing-API-key states above the conversation. */
export default function StatusBanner({ online, health }) {
  let banner = null;
  if (!online) {
    banner = { icon: WifiOff, text: "You're offline. Messages can't be sent until you reconnect.", tone: 'amber' };
  } else if (health && !health.reachable) {
    banner = { icon: ServerOff, text: "Can't reach the AURA server. Start it with npm run dev, then refresh.", tone: 'rose' };
  } else if (health && !health.configured) {
    banner = { icon: KeyRound, text: 'Groq API key not set. Add GROQ_API_KEY to your .env file and restart the server.', tone: 'amber' };
  }
  const tones = { amber: 'border-amber-400/25 bg-amber-400/10 text-amber-600 dark:text-amber-300', rose: 'border-rose-400/25 bg-rose-400/10 text-rose-600 dark:text-rose-300' };

  return (
    <AnimatePresence initial={false}>
      {banner && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
          <div className={`mx-4 mt-3 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${tones[banner.tone]}`} role="alert">
            <banner.icon size={16} className="shrink-0" />
            {banner.text}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
