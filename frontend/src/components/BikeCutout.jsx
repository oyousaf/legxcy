import { photoSet } from "../lib/photo";

// Lazy photos let the browser use their real laid-out width where it can.
const LAZY_SIZES = "auto, (min-width: 1024px) 25vw, 50vw";

// Bike photos are transparent cut-outs, trimmed so the tyres touch the bottom
// edge. Anything else (say, a white-background photo uploaded from the
// dashboard) is multiplied into the ground colour instead.
export default function BikeCutout({ src, alt = "", priority = false, className = "", style, sizes }) {
  if (!src) return null;
  const isCutout = /-cut\.webp($|\?)/.test(src);
  return (
    <img
      srcSet={photoSet(src)}
      sizes={sizes ?? LAZY_SIZES}
      src={src}
      alt={alt}
      draggable={false}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      style={style}
      className={`object-contain object-bottom select-none ${isCutout ? "" : "mix-blend-multiply"} ${className}`}
    />
  );
}
