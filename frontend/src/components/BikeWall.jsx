import BikeCard from "./BikeCard";

// Four bikes edge to edge, used under a section heading.
export default function BikeWall({ id, title, action, bikes }) {
  if (!bikes.length) return null;
  return (
    <section aria-labelledby={id}>
      <div className="bg-white">
        <div className="mx-auto flex max-w-400 flex-wrap items-end justify-between gap-x-8 gap-y-5 px-4 pt-20 pb-10 sm:px-8 lg:pt-28">
          <h2 id={id} className="display text-[clamp(3rem,7vw,6.5rem)]">{title}</h2>
          {action}
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {bikes.map((p, i) => (
          <BikeCard key={p.id} product={p} alt={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}
