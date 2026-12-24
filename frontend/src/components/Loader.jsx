export default function Loader({ label = "Loading", className = "min-h-[60vh]" }) {
  return (
    <div className={`grid place-items-center ${className}`} role="status">
      <div className="flex items-end gap-1.5" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="w-3 animate-pulse rounded-t-xs bg-ink forest:bg-white"
            style={{ height: `${16 + i * 9}px`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
