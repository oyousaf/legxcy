import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPlus } from "react-icons/lu";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { useAdminData } from "../lib/useAdminData";
import Accounts, { AccountDetails } from "../components/admin/Accounts";
import Orders, { OrderDetails } from "../components/admin/Orders";
import Overview from "../components/admin/Overview";
import ProductManager from "../components/admin/ProductManager";
import BikeForm from "../components/admin/BikeForm";
import Dialog from "../components/Dialog";
import Loader from "../components/Loader";
import Seo from "../components/Seo";

const TABS = [
  { id: "overview", label: "Overview", Panel: Overview, needsData: true },
  { id: "orders", label: "Orders", Panel: Orders, needsData: true },
  { id: "accounts", label: "Accounts", Panel: Accounts, needsData: true },
  { id: "bikes", label: "Bikes", Panel: ProductManager },
];

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const tabRefs = useRef([]);
  const { data, error } = useAdminData();
  useGround("forest");
  const active = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];
  const select = (tab) => setParams({ tab: tab.id }, { replace: true, preventScrollReset: true });

  // An open order or account lives in the URL, so Back steps through them.
  const order = data?.orders.find((o) => o.id === params.get("order"));
  const account = data?.accounts.find((a) => a.id === params.get("account"));
  const open = (detail) => setParams({ tab: active.id, ...detail }, { preventScrollReset: true });
  const close = () => select(active);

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
        <div role="tablist" aria-label="Dashboard sections" className="flex max-w-full overflow-x-auto rounded-full bg-ink p-1 sm:gap-1">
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
              className={`min-h-11 shrink-0 rounded-full px-3 focus-visible:-outline-offset-3 sm:px-5 font-semibold transition-colors ${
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
        {!active.needsData ? (
          <active.Panel />
        ) : error ? (
          <p role="alert" className="rounded-2xl bg-alarm p-5">Couldn&rsquo;t load the dashboard: {error}</p>
        ) : data ? (
          <active.Panel data={data} onOpen={open} onTab={(id) => select({ id })} />
        ) : (
          <Loader className="min-h-80" label="Loading dashboard" />
        )}
      </div>

      {order && (
        <Dialog key={order.id} title={`Order #${order.number}`} onClose={close} width="max-w-xl">
          <OrderDetails order={order} onOpen={open} />
        </Dialog>
      )}
      {!order && account && (
        <Dialog key={account.id} title="Account" onClose={close} width="max-w-xl">
          <AccountDetails account={account} onOpen={open} />
        </Dialog>
      )}

      {adding && (
        <Dialog title="Add bike" onClose={() => setAdding(false)} width="max-w-2xl">
          <BikeForm onDone={() => setAdding(false)} />
        </Dialog>
      )}
    </section>
  );
}
