import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { LuShoppingBag, LuUser, LuLogOut, LuGauge } from "react-icons/lu";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import ProfileDialog from "./ProfileDialog";

const links = [
  { to: "/category/all", label: "All bikes" },
  { to: "/category/mid", label: "Mid-drive" },
  { to: "/category/hub", label: "Hub-drive" },
];

const navLink = ({ isActive }) =>
  `flex min-h-11 items-center decoration-3 underline-offset-8 hover:underline ${isActive ? "underline" : ""}`;

const iconLink = "flex size-11 items-center justify-center rounded-full transition-colors hover:bg-ink hover:text-white";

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
    <header className="fixed inset-x-0 top-0 z-50 bg-(--ground) forest:text-bone [view-transition-name:site-header] print:hidden">
      <div className="mx-auto flex h-18 max-w-400 items-center gap-3 px-4 md:gap-8 sm:px-8">
        <Link viewTransition to="/" onClick={onLogoClick} className="shrink-0" aria-label="Legxcy home">
          <img src="/logo.png" alt="" width={78} height={40} className="h-11 w-auto brightness-0 select-none forest:opacity-90 forest:invert" draggable={false} />
        </Link>

        <nav aria-label="Bikes" className="hidden flex-1 items-center gap-7 font-semibold md:flex">
          {links.map((l) => (
            <NavLink viewTransition key={l.to} to={l.to} className={navLink}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link viewTransition
            to="/category/all"
            className="flex min-h-11 items-center px-1 font-semibold whitespace-nowrap md:hidden"
          >
            All bikes
          </Link>

          {isAdmin && (
            <Link viewTransition
              to="/secret-dashboard"
              className={iconLink}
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
                className={`${iconLink} relative`}
                aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
              >
                <LuShoppingBag size={20} />
                {count > 0 && (
                  <span className="absolute top-0 right-0 grid min-w-5 place-items-center rounded-full bg-ink px-1 text-xs leading-5 font-bold text-white tabular forest:bg-bone forest:text-ink">
                    {count}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold transition-colors hover:bg-ink hover:text-white"
              >
                <LuUser size={20} aria-hidden />
                <span className="hidden max-w-32 truncate sm:inline">{profile?.name || "Account"}</span>
                <span className="sr-only sm:hidden">Account</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className={iconLink}
                aria-label="Log out"
                title="Log out"
              >
                <LuLogOut size={20} />
              </button>
            </>
          ) : (
            <>
              <Link viewTransition to="/login" className="hidden min-h-11 items-center px-3 font-semibold decoration-3 underline-offset-8 hover:underline sm:flex">
                Log in
              </Link>
              <Link viewTransition
                to="/signup"
                className="flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink-soft"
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
