import { motion } from 'framer-motion';
import { ArrowRight, Code2, Compass, Feather, Sparkles, Zap } from 'lucide-react';
import AuraLogo from './AuraLogo';
import AuraOrb from './AuraOrb';

const FEATURES = [
  {
    num: '01',
    title: 'Create',
    desc: 'Turn your thoughts into words, stories and ideas.',
    icon: Feather,
    accent: 'from-[#8765FF]/25 via-[#B9A5FF]/10 to-transparent',
    iconColor: 'text-[#B9A5FF]',
    borderHover: 'hover:border-[#8765FF]/45',
  },
  {
    num: '02',
    title: 'Develop',
    desc: 'Understand code, solve problems and build better.',
    icon: Code2,
    accent: 'from-[#4D9DFF]/25 via-[#8765FF]/10 to-transparent',
    iconColor: 'text-[#4D9DFF]',
    borderHover: 'hover:border-[#4D9DFF]/45',
  },
  {
    num: '03',
    title: 'Discover',
    desc: 'Explore new concepts and learn something unexpected.',
    icon: Compass,
    accent: 'from-[#B9A5FF]/20 via-[#4D9DFF]/10 to-transparent',
    iconColor: 'text-[#B9A5FF]',
    borderHover: 'hover:border-[#B9A5FF]/45',
  },
  {
    num: '04',
    title: 'Imagine',
    desc: 'Brainstorm, plan and bring your ideas to life.',
    icon: Sparkles,
    accent: 'from-[#8765FF]/20 via-[#4D9DFF]/20 to-transparent',
    iconColor: 'text-[#8765FF]',
    borderHover: 'hover:border-[#8765FF]/45',
  },
];

const AMBIENT_PARTICLES = [
  { top: '16%', left: '12%', size: 3, duration: 7, delay: 0 },
  { top: '28%', left: '84%', size: 2.5, duration: 9, delay: 1.2 },
  { top: '62%', left: '18%', size: 2, duration: 8, delay: 2.5 },
  { top: '74%', left: '78%', size: 3, duration: 10, delay: 0.8 },
  { top: '44%', left: '90%', size: 2, duration: 6.5, delay: 1.9 },
  { top: '82%', left: '42%', size: 2.5, duration: 8.5, delay: 3.1 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function LandingPage({ onEnter }) {
  const scrollToCapabilities = () => {
    document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#080914] text-[#F7F7FF]"
    >
      {/* Ambient background lights & particles */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-[15%] h-[36rem] w-[36rem] rounded-full bg-[#8765FF]/20 blur-[150px]" />
        <div className="absolute right-[-10%] top-[22%] h-[32rem] w-[32rem] rounded-full bg-[#4D9DFF]/15 blur-[150px]" />
        <div className="absolute -bottom-48 left-[35%] h-[30rem] w-[30rem] rounded-full bg-[#8765FF]/15 blur-[150px]" />
        <div className="ambient-grid absolute inset-0 opacity-60" />

        {AMBIENT_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-[#B9A5FF]/50"
            style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
            animate={{ y: [0, -18, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <AuraLogo size={36} />
          <div className="flex items-center gap-2.5">
            <span className="text-base font-bold tracking-tight text-[#F7F7FF]">AURA AI</span>
            <span className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#101326]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#9295AC] sm:inline-flex">
              <Zap className="h-3 w-3 text-[#8765FF]" />
              Powered by Groq
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={scrollToCapabilities}
            className="hidden text-sm font-medium text-[#9295AC] transition hover:text-[#F7F7FF] sm:inline-block"
          >
            Capabilities
          </button>
          <motion.button
            type="button"
            onClick={onEnter}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-xl border border-white/15 bg-[#101326]/90 px-4 py-2 text-sm font-semibold text-[#F7F7FF] shadow-[0_0_24px_rgba(135,101,255,0.2)] backdrop-blur-md transition hover:border-[#8765FF]/60 hover:bg-[#161b36]"
          >
            Get Started
          </motion.button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-84px)] max-w-6xl flex-col items-center justify-center px-5 pb-16 pt-6 text-center sm:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#8765FF]/30 bg-[#101326]/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B9A5FF] backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#8765FF] shadow-[0_0_8px_#8765FF]" />
          YOUR PERSONAL AI COMPANION
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="max-w-3xl text-4xl font-extrabold tracking-tight text-[#F7F7FF] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.08]"
        >
          Meet a <span className="text-gradient">new way to think.</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
          className="mt-5 max-w-xl text-base leading-relaxed text-[#9295AC] sm:text-lg"
        >
          From curious questions to ambitious ideas, AURA turns your thoughts into meaningful conversations.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={3}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <motion.button
            type="button"
            onClick={onEnter}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8765FF] to-[#4D9DFF] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_35px_-5px_rgba(135,101,255,0.55)] transition hover:shadow-[0_14px_40px_-5px_rgba(77,157,255,0.6)]"
          >
            Start Exploring
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>

          <motion.button
            type="button"
            onClick={scrollToCapabilities}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-[#101326]/70 px-6 py-3.5 text-sm font-semibold text-[#F7F7FF] backdrop-blur-md transition hover:border-white/25 hover:bg-[#101326]"
          >
            Discover AURA
          </motion.button>
        </motion.div>

        {/* Central Signature Orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 sm:mt-14"
        >
          <AuraOrb size="lg" />
        </motion.div>
      </section>

      {/* Secondary Section: Capabilities */}
      <section
        id="capabilities"
        className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B9A5FF]">
            Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F7F7FF] sm:text-4xl">
            One assistant. <span className="text-gradient">Endless possibilities.</span>
          </h2>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#101326]/70 p-6 backdrop-blur-xl transition-colors duration-300 ${f.borderHover}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${f.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                />
                <div className="relative z-10 flex flex-col justify-between gap-8">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tracking-wider text-[#9295AC]">
                      {f.num}
                    </span>
                    <div className={`rounded-2xl border border-white/10 bg-white/[0.04] p-3 ${f.iconColor}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#F7F7FF]">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9295AC]">{f.desc}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mt-20 flex flex-col items-center rounded-3xl border border-white/10 bg-[#101326]/65 px-6 py-12 text-center backdrop-blur-xl"
        >
          <h3 className="text-2xl font-bold tracking-tight text-[#F7F7FF] sm:text-3xl">
            Ready to explore?
          </h3>
          <p className="mt-2 max-w-md text-sm text-[#9295AC]">
            Step into your personal AI workspace powered by Groq.
          </p>
          <motion.button
            type="button"
            onClick={onEnter}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8765FF] to-[#4D9DFF] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_35px_-5px_rgba(135,101,255,0.5)] transition hover:shadow-[0_14px_40px_-5px_rgba(77,157,255,0.6)]"
          >
            Enter AURA AI
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </section>
    </motion.div>
  );
}
