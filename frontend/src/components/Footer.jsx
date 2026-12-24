import { Link } from "react-router";

const year = new Date().getFullYear();

const columns = [
  {
    title: "Bikes",
    links: [
      { to: "/category/all", label: "All bikes" },
      { to: "/category/mid", label: "Mid-drive" },
      { to: "/category/hub", label: "Hub-drive" },
    ],
  },
  {
    title: "Account",
    links: [
      { to: "/login", label: "Log in" },
      { to: "/signup", label: "Create account" },
      { to: "/cart", label: "Cart" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden bg-ink text-white forest:text-bone **:focus-visible:outline-white">
      <div className="mx-auto grid max-w-400 grid-cols-2 gap-x-8 gap-y-12 px-4 pt-20 pb-12 sm:px-8 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="display text-[clamp(5rem,13vw,12rem)]">Ride quiet</p>
          <p className="mt-6 max-w-sm text-lg text-white/80">
            Electric dirt bikes, pit bikes and e-motos. Off-road machines, priced in pounds.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-2 text-lg font-bold">{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link viewTransition to={l.to} className="inline-flex min-h-11 items-center text-lg text-white/80 decoration-2 underline-offset-4 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto flex max-w-400 flex-col gap-2 px-4 pt-4 pb-8 text-white/80 sm:flex-row sm:justify-between sm:px-8 sm:pr-28">
        <p>&copy; {year} Legxcy. All rights reserved.</p>
        <p>
          Built with{" "}
          <span className="inline-block motion-safe:animate-heartbeat" role="img" aria-label="love">
            💚
          </span>{" "}
          by{" "}
          <a
            href="https://legxcysol.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white underline decoration-2 underline-offset-4 hover:decoration-4"
          >
            Legxcy Solutions
          </a>
        </p>
      </div>
    </footer>
  );
}
