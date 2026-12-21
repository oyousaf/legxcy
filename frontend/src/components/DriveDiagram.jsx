// A two-wheel schematic with the motor marked where each drive type puts it.
export default function DriveDiagram({ drive }) {
  const motor = drive === "hub" ? { cx: 62, cy: 112 } : { cx: 150, cy: 104 };
  return (
    <svg viewBox="0 0 300 160" className="w-full" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2" className="text-bone/45">
        <circle cx="62" cy="112" r="42" />
        <circle cx="238" cy="112" r="42" />
        <circle cx="62" cy="112" r="4" />
        <circle cx="238" cy="112" r="4" />
        <path d="M62 112 L150 104 L206 52 L238 112 M150 104 L120 58 L206 52 M108 52 h30 M206 52 l6 -16 h16" strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {drive === "mid" && (
        <path d="M150 104 L62 112" stroke="var(--color-volt)" strokeWidth="2" strokeDasharray="4 4" />
      )}
      <circle cx={motor.cx} cy={motor.cy} r="18" fill="var(--color-volt)" opacity="0.18" className="motion-safe:animate-ping [transform-box:fill-box] [transform-origin:center]" />
      <circle cx={motor.cx} cy={motor.cy} r="11" fill="var(--color-volt)" />
    </svg>
  );
}
