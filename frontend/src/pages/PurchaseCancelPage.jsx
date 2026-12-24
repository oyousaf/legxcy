import { Link } from "react-router";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import Seo from "../components/Seo";

export default function PurchaseCancelPage() {
  useGround("trail");
  return (
    <section className="mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-400 flex-col justify-center px-4 py-16 sm:px-8">
      <Seo title="Checkout cancelled" description="Your checkout was cancelled. No payment was taken." path="/purchase-cancel" noindex />
      <h1 className="display text-[clamp(4.5rem,15vw,14rem)]">Pulled over</h1>
      <p className="mt-6 max-w-lg text-lg">Checkout was cancelled and no payment was taken. Your bikes are still in your cart whenever you&rsquo;re ready.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link viewTransition to="/cart" className={button.primary}>Back to cart</Link>
        <Link viewTransition to="/category/all" className={button.secondary}>Keep browsing</Link>
      </div>
    </section>
  );
}
