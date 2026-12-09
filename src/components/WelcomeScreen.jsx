import { motion } from 'framer-motion';
import { Code2, Compass, Lightbulb, PenTool } from 'lucide-react';
import AuraOrb from './AuraOrb';
import SuggestionCard from './SuggestionCard';

const SUGGESTIONS = [
  { icon: PenTool, title: 'Write', description: 'Write something creative.', accent: 'from-[#8765FF] to-[#B9A5FF]' },
  { icon: Compass, title: 'Understand', description: 'Help me understand a concept.', accent: 'from-[#4D9DFF] to-[#8765FF]' },
  { icon: Code2, title: 'Build', description: 'Build something with code.', accent: 'from-[#8765FF] to-[#4D9DFF]' },
  { icon: Lightbulb, title: 'Brainstorm', description: 'Brainstorm a new idea.', accent: 'from-[#B9A5FF] to-[#4D9DFF]' },
];

const fade = (delay) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] } });

export default function WelcomeScreen({ onPick, disabled }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-5 py-10 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <AuraOrb size="sm" />
      </motion.div>
      <motion.h1 {...fade(0.15)} className="mt-8 text-[1.9rem] font-extrabold leading-[1.12] tracking-tight sm:text-4xl">
        What shall we <span className="text-gradient">explore today?</span>
      </motion.h1>
      <motion.p {...fade(0.25)} className="mt-3 max-w-md text-base text-muted sm:text-lg">
        Your next idea starts with a question.
      </motion.p>
      <div className="mt-10 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s, i) => (
          <motion.div key={s.title} {...fade(0.35 + i * 0.07)}>
            <fieldset disabled={disabled} className="contents">
              <SuggestionCard {...s} onClick={() => onPick(s.description)} />
            </fieldset>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
