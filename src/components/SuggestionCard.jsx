import { motion } from 'framer-motion';

export default function SuggestionCard({ icon: Icon, title, description, accent, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="group relative overflow-hidden rounded-2xl border border-line/10 bg-surface/60 p-4 text-left backdrop-blur transition-colors hover:border-violet-400/40 sm:p-5"
    >
      <div className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${accent} opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-50`} />
      <div className={`relative mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-lg`}>
        <Icon size={19} strokeWidth={2.1} />
      </div>
      <div className="relative text-[0.95rem] font-semibold">{title}</div>
      <div className="relative mt-0.5 text-sm text-muted">{description}</div>
    </motion.button>
  );
}
