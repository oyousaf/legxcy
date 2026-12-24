import { useGround } from "../lib/useGround";

export default function AuthShell({ ground, title, children, footer }) {
  useGround(ground);
  return (
    <section className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-400 gap-10 px-4 pt-8 pb-20 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
      <h1 className="display text-[clamp(5rem,17vw,17rem)]">{title}</h1>
      <div>
        <div className="rounded-2xl bg-white p-6 sm:p-9">{children}</div>
        <p className="mt-5">{footer}</p>
      </div>
    </section>
  );
}
