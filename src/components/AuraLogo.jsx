import { useId } from 'react';

export default function AuraLogo({ size = 36, glow = true, className = '' }) {
  const id = `g${useId().replace(/:/g, '')}`;
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      {glow && <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 opacity-40 blur-lg" />}
      <svg viewBox="0 0 40 40" width={size} height={size} className="relative" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset=".55" stopColor="#6366F1" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill={`url(#${id})`} />
        <path d="M20 8.5c.9 5.6 3.4 8.6 9.5 11.5-6.1 2.9-8.6 5.9-9.5 11.5-.9-5.6-3.4-8.6-9.5-11.5C16.6 17.1 19.1 14.1 20 8.5Z" fill="#fff" fillOpacity=".96" />
        <circle cx="30.5" cy="10" r="1.7" fill="#fff" fillOpacity=".7" />
      </svg>
    </div>
  );
}
