import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { LuShoppingBag, LuUser, LuLogOut, LuGauge } from "react-icons/lu";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import ProfileDialog from "./ProfileDialog";

const links = [
  { to: "/category/all", label: "All machines" },
  { to: "/category/mid", label: "Mid drive" },
  { to: "/category/hub", label: "Hub drive" },
];

const navLink = ({ isActive }) =>
  `relative py-2 font-mono text-xs tracking-[0.14em] uppercase transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-volt after:transition-transform after:duration-300 ${
    isActive ? "text-bone after:scale-x-100" : "text-bone/65 hover:text-bone after:scale-x-0"
  }`;

export default function Header() {
  const { user, profile, logout } = useUserStore();
  const count = useCartStore((s) => s.cart.reduce((n, item) => n + item.quantity, 0));
  const [profileOpen, setProfileOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = profile?.role === "admin";

  const onLogoClick = () => {
    if (pathname === "/") window.scrollTo({ top: 0 });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 [view-transition-name:site-header] border-b border-ink-line/70 bg-ink/85 backdrop-blur-lg print:hidden">
      <div className="mx-auto flex h-16 max-w-360 items-center gap-6 px-4 sm:px-8">
        <Link viewTransition to="/" onClick={onLogoClick} className="shrink-0" aria-label="Legxcy home">
          <img src="/logo.png" alt="" width={78} height={40} className="h-10 w-auto select-none" draggable={false} />
        </Link>

        <nav aria-label="Machines" className="hidden flex-1 items-center gap-7 md:flex">
          {links.map((l) => (
            <NavLink viewTransition key={l.to} to={l.to} className={navLink}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link viewTransition
            to="/category/all"
            className="flex min-h-11 items-center px-2 font-mono text-xs tracking-[0.14em] text-bone/80 uppercase md:hidden"
          >
            Machines
          </Link>

          {isAdmin && (
            <Link viewTransition
              to="/secret-dashboard"
              className="flex size-11 items-center justify-center text-bone/80 transition-colors hover:text-volt"
              aria-label="Admin dashboard"
              title="Admin dashboard"
            >
              <LuGauge size={20} />
            </Link>
          )}

          {user ? (
            <>
              <Link viewTransition
                to="/cart"
                className="relative flex size-11 items-center justify-center text-bone/80 transition-colors hover:text-volt"
                aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
              >
                <LuShoppingBag size={20} />
                {count > 0 && (
                  <span className="absolute top-1.5 right-1 grid min-w-4.5 place-items-center rounded-xs bg-volt px-1 font-mono text-[0.65rem] leading-4.5 font-bold text-ink">
                    {count}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="flex min-h-11 items-center gap-2 px-2 text-sm text-bone/80 transition-colors hover:text-volt"
              >
                <LuUser size={20} aria-hidden />
                <span className="hidden max-w-32 truncate sm:inline">{profile?.name || "Account"}</span>
                <span className="sr-only sm:hidden">Account</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex size-11 items-center justify-center text-bone/80 transition-colors hover:text-volt"
                aria-label="Log out"
                title="Log out"
              >
                <LuLogOut size={20} />
              </button>
            </>
          ) : (
            <>
              <Link viewTransition to="/login" className="hidden min-h-11 items-center px-3 text-sm font-semibold text-bone/80 hover:text-volt sm:flex">
                Log in
              </Link>
              <Link viewTransition
                to="/signup"
                className="flex min-h-10 items-center rounded-xs bg-volt px-4 text-xs font-bold tracking-wider text-ink uppercase transition-colors hover:bg-bone"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </div>

      {profileOpen && <ProfileDialog onClose={() => setProfileOpen(false)} />}
    </header>
  );
}
