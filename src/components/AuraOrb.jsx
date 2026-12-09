import { motion } from 'framer-motion';

const ORBIT_PARTICLES = [
  { size: 5, radius: '112%', duration: 14, delay: 0, color: '#B9A5FF', tilt: 'rotate-[18deg]' },
  { size: 4, radius: '126%', duration: 19, delay: -5, color: '#4D9DFF', tilt: '-rotate-[24deg]' },
  { size: 3.5, radius: '104%', duration: 11, delay: -3, color: '#8765FF', tilt: 'rotate-[52deg]' },
  { size: 3, radius: '134%', duration: 23, delay: -9, color: '#F7F7FF', tilt: '-rotate-[40deg]' },
];

/**
 * Signature AURA glowing 3D-inspired orb with layered translucent gradients,
 * breathing core, shifting light, and orbiting particles.
 */
export default function AuraOrb({ size = 'lg', className = '' }) {
  const isLarge = size === 'lg';
  const box = isLarge
    ? 'h-56 w-56 sm:h-72 sm:w-72 lg:h-80 lg:w-80'
    : 'h-24 w-24 sm:h-28 sm:w-28';

  return (
    <motion.div
      aria-hidden="true"
      className={`relative flex items-center justify-center select-none ${box} ${className}`}
      animate={{ y: [0, isLarge ? -12 : -6, 0] }}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Outer ambient halo */}
      <motion.div
        className="absolute -inset-8 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(135, 101, 255, 0.55), rgba(77, 157, 255, 0.28) 55%, transparent 75%)',
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Orbiting particle rings */}
      {ORBIT_PARTICLES.map((p, idx) => (
        <div
          key={idx}
          className={`pointer-events-none absolute inset-0 flex items-center justify-center ${p.tilt}`}
        >
          <motion.div
            className="relative rounded-full border border-white/[0.04]"
            style={{ width: p.radius, height: p.radius }}
            animate={{ rotate: 360 }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: 'linear',
              delay: p.delay,
            }}
          >
            <span
              className="absolute -top-1 left-1/2 -translate-x-1/2 rounded-full"
              style={{
                width: isLarge ? p.size : Math.max(2.5, p.size - 1.5),
                height: isLarge ? p.size : Math.max(2.5, p.size - 1.5),
                background: p.color,
                boxShadow: `0 0 12px ${p.color}`,
              }}
            />
          </motion.div>
        </div>
      ))}

      {/* Main sphere body */}
      <motion.div
        className="relative h-full w-full overflow-hidden rounded-full border border-white/15 shadow-[0_0_60px_rgba(135,101,255,0.35),inset_0_0_40px_rgba(185,165,255,0.22)]"
        style={{
          background:
            'radial-gradient(circle at 30% 28%, rgba(185, 165, 255, 0.35), rgba(135, 101, 255, 0.24) 38%, rgba(16, 19, 38, 0.92) 78%, #080914 100%)',
        }}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Shifting conic light layer 1 */}
        <motion.div
          className="absolute -inset-6 rounded-full opacity-70 mix-blend-screen blur-xl"
          style={{
            background:
              'conic-gradient(from 0deg at 50% 50%, rgba(135, 101, 255, 0.8), rgba(77, 157, 255, 0.65), transparent 55%, rgba(185, 165, 255, 0.75))',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        />

        {/* Shifting counter-rotating layer 2 */}
        <motion.div
          className="absolute inset-2 rounded-full opacity-55 mix-blend-screen blur-lg"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 50%, rgba(77, 157, 255, 0.7), transparent 45%, rgba(135, 101, 255, 0.75), transparent 85%)',
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        />

        {/* Inner glowing core */}
        <motion.div
          className="absolute inset-[22%] rounded-full blur-md"
          style={{
            background:
              'radial-gradient(circle at 42% 40%, rgba(247, 247, 255, 0.85), rgba(185, 165, 255, 0.6) 40%, rgba(77, 157, 255, 0.25) 75%, transparent 100%)',
          }}
          animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.75, 0.98, 0.75] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Specular glass highlight */}
        <div
          className="pointer-events-none absolute left-[14%] top-[10%] h-[32%] w-[48%] -rotate-12 rounded-full opacity-45 blur-[2px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(247, 247, 255, 0.65) 0%, rgba(247, 247, 255, 0) 100%)',
          }}
        />
      </motion.div>
    </motion.div>
  );
}
