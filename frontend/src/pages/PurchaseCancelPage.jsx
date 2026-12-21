import { Link } from "react-router";
import { button, eyebrow } from "../lib/ui";
import Seo from "../components/Seo";

export default function PurchaseCancelPage() {
  return (
    <section className="mx-auto flex min-h-[75vh] max-w-360 flex-col justify-center px-4 py-20 sm:px-8">
      <Seo title="Checkout cancelled" description="Your checkout was cancelled. No payment was taken." path="/purchase-cancel" noindex />
      <p className={eyebrow}>Checkout cancelled</p>
      <h1 className="display mt-4 text-[clamp(4rem,11vw,9.5rem)]">
        Pulled
        <br />
        <span className="text-volt">over.</span>
      </h1>
      <p className="mt-6 max-w-md text-lg text-bone/70">No payment was taken. Your bikes are still in your cart whenever you&rsquo;re ready.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link viewTransition to="/cart" className={button.primary}>Back to cart</Link>
        <Link viewTransition to="/category/all" className={button.secondary}>Keep browsing</Link>
      </div>
    </section>
  );
}
