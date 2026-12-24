import { Link } from "react-router";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import Seo from "../components/Seo";

export default function NotFoundPage() {
  useGround("starter");
  return (
    <section className="@container relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-400 flex-col justify-end overflow-hidden px-4 pt-10 pb-16 sm:px-8">
      <Seo title="Not found" description="This page doesn't exist." noindex />
      <p aria-hidden className="race-number absolute top-20 right-4 text-[52cqw] sm:right-8">404</p>
      <h1 className="display relative text-[clamp(4.5rem,15vw,14rem)]">Off the trail</h1>
      <p className="relative mt-5 max-w-md text-lg">That page doesn&rsquo;t exist, or the bike&rsquo;s been sold.</p>
      <Link viewTransition to="/category/all" className={`${button.primary} relative mt-7 self-start`}>
        Back to the bikes
      </Link>
    </section>
  );
}
