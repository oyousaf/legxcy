import { Link } from "react-router";
import { button, eyebrow } from "../lib/ui";
import Seo from "../components/Seo";

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-360 flex-col justify-center px-4 py-24 sm:px-8">
      <Seo title="Not found" description="This page doesn't exist." noindex />
      <p className={eyebrow}>Error 404</p>
      <h1 className="display mt-4 text-[clamp(4rem,14vw,12rem)]">
        Off the
        <br />
        <span className="text-volt">trail.</span>
      </h1>
      <p className="mt-6 max-w-md text-lg text-bone/70">That page doesn&rsquo;t exist, or the bike&rsquo;s been sold.</p>
      <Link viewTransition to="/category/all" className={`${button.primary} mt-10 self-start`}>
        Back to the machines
      </Link>
    </section>
  );
}
