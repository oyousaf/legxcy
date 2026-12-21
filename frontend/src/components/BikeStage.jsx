// Bikes come from many sources: cut-outs, white studio shots, dark photos.
// A bone stage with multiply blending makes white backgrounds disappear so the
// cut-outs and studio shots read as one set.
export default function BikeStage({ src, alt, className = "", priority = false, sizes, style }) {
  return (
    <div className={`relative isolate overflow-hidden bg-bone ${className}`} style={style}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_45%,#fbfaf6_0%,transparent_70%)]"
      />
      <div aria-hidden className="absolute inset-x-[8%] bottom-[12%] -z-10 h-px bg-ink/15" />
      {src ? (
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 size-full object-contain p-[6%] mix-blend-multiply"
        />
      ) : null}
    </div>
  );
}
