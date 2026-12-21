import { useRef } from "react";
import { useSearchParams } from "react-router";
import { eyebrow } from "../lib/ui";
import ProductManager from "../components/admin/ProductManager";
import BikeForm from "../components/admin/BikeForm";
import AnalyticsPanel from "../components/admin/AnalyticsPanel";
import Seo from "../components/Seo";

const TABS = [
  { id: "products", label: "Bikes", Panel: ProductManager },
  { id: "add", label: "Add bike", Panel: () => <div className="max-w-2xl"><BikeForm /></div> },
  { id: "analytics", label: "Analytics", Panel: AnalyticsPanel },
];

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const tabRefs = useRef([]);
  const active = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];
  const select = (tab) => setParams({ tab: tab.id }, { replace: true });

  const onKeyDown = (e, i) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = TABS[(next + TABS.length) % TABS.length];
    select(tab);
    tabRefs.current[TABS.indexOf(tab)]?.focus();
  };

  return (
    <section className="mx-auto max-w-360 px-4 pt-14 pb-20 sm:px-8">
      <Seo title="Dashboard" description="Legxcy admin dashboard." path="/secret-dashboard" noindex />
      <p className={eyebrow}>Admin</p>
      <h1 className="display mt-4 text-[clamp(3.25rem,8vw,6.5rem)]">Dashboard</h1>

      <div role="tablist" aria-label="Dashboard sections" className="mt-10 flex border-b border-ink-line">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => (tabRefs.current[i] = el)}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t === active}
            aria-controls={`panel-${t.id}`}
            tabIndex={t === active ? 0 : -1}
            onClick={() => select(t)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`-mb-px min-h-12 border-b-2 px-5 font-mono text-xs tracking-wider uppercase transition-colors ${
              t === active ? "border-volt text-bone" : "border-transparent text-bone/55 hover:text-bone"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} className="pt-8">
        <active.Panel />
      </div>
    </section>
  );
}
