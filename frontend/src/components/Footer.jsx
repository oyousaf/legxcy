import { Link } from "react-router";

const year = new Date().getFullYear();

const columns = [
  {
    title: "Machines",
    links: [
      { to: "/category/all", label: "All machines" },
      { to: "/category/mid", label: "Mid drive" },
      { to: "/category/hub", label: "Hub drive" },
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
    <footer className="relative z-10 border-t border-ink-line bg-ink-deep">
      <div className="mx-auto grid max-w-360 gap-12 px-4 pt-16 pb-10 sm:px-8 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="display text-6xl text-bone sm:text-7xl">
            Ride
            <br />
            <span className="text-volt">quiet.</span>
          </p>
          <p className="mt-5 max-w-sm text-sm text-bone/65">
            Electric dirt bikes, pit bikes and e-motos. Off-road machines, priced in pounds.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-4 font-mono text-xs tracking-[0.18em] text-bone/50 uppercase">{col.title}</h2>
            <ul className="space-y-1">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link viewTransition to={l.to} className="inline-flex min-h-9 items-center text-bone/85 transition-colors hover:text-volt">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-ink-line">
        <div className="mx-auto flex max-w-360 flex-col gap-3 px-4 py-6 font-mono text-xs text-bone/55 sm:flex-row sm:items-center sm:justify-between sm:px-8">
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
              className="text-bone/85 underline decoration-volt/60 underline-offset-4 transition-colors hover:text-volt"
            >
              Legxcy Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
