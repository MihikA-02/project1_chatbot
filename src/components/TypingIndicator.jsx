export default function TypingIndicator() {
  return (
    <div className="flex h-7 items-center gap-1.5" role="status" aria-label="AURA is thinking">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 animate-dot rounded-full bg-gradient-to-br from-violet-400 to-cyan-300"
          style={{ animationDelay: `${i * 0.16}s` }}
        />
      ))}
    </div>
  );
}
