import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPlus } from "react-icons/lu";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import Overview from "../components/admin/Overview";
import ProductManager from "../components/admin/ProductManager";
import BikeForm from "../components/admin/BikeForm";
import Dialog from "../components/Dialog";
import Seo from "../components/Seo";

const TABS = [
  { id: "overview", label: "Overview", Panel: Overview },
  { id: "bikes", label: "Bikes", Panel: ProductManager },
];

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const tabRefs = useRef([]);
  useGround("forest");
  const active = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];
  const select = (tab) => setParams({ tab: tab.id }, { replace: true, preventScrollReset: true });

  const onKeyDown = (e, i) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const index = (next + TABS.length) % TABS.length;
    select(TABS[index]);
    tabRefs.current[index]?.focus();
  };

  return (
    <section className="mx-auto max-w-400 px-4 pt-8 pb-20 text-white sm:px-8">
      <Seo title="Dashboard" description="Legxcy admin dashboard." path="/secret-dashboard" noindex />
      <h1 className="display text-[clamp(3.75rem,9vw,8rem)]">Dashboard</h1>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 sm:mt-8">
        <div role="tablist" aria-label="Dashboard sections" className="flex gap-1 rounded-full bg-ink p-1">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => (tabRefs.current[i] = el)}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={t === active}
              aria-controls={`panel-${t.id}`}
              tabIndex={t === active ? 0 : -1}
              onClick={() => select(t)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`min-h-11 rounded-full px-5 font-semibold transition-colors ${
                t === active ? "bg-white text-ink" : "hover:bg-white/15"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setAdding(true)} className={`${button.primary} bg-white! text-ink! hover:bg-starter!`}>
          <LuPlus aria-hidden /> Add bike
        </button>
      </div>

      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} className="pt-6 sm:pt-8">
        <active.Panel />
      </div>

      {adding && (
        <Dialog title="Add bike" onClose={() => setAdding(false)} width="max-w-2xl">
          <BikeForm onDone={() => setAdding(false)} />
        </Dialog>
      )}
    </section>
  );
}
