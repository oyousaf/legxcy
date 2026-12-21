import { eyebrow } from "../lib/ui";

export default function AuthShell({ kicker, title, children, footer }) {
  return (
    <section className="mx-auto grid min-h-[80vh] max-w-360 gap-12 px-4 py-14 sm:px-8 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-6">
        <p className={eyebrow}>{kicker}</p>
        <h1 className="display mt-4 text-[clamp(4rem,11vw,9.5rem)]">{title}</h1>
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <div className="border border-ink-line bg-ink-deep/60 p-6 sm:p-8">{children}</div>
        <p className="mt-5 text-sm text-bone/65">{footer}</p>
      </div>
    </section>
  );
}
