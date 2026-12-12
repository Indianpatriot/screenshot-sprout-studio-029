import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  UserRound,
  X,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) navigate({ to: "/login" });
  }, [navigate, user]);

  if (!user) {
    return null;
  }

  const links = [
    { to: "/" as const, label: "Discover", icon: LayoutDashboard },
    { to: "/my-bookings" as const, label: "My bookings", icon: Ticket },
    ...(user.role === "admin"
      ? [{ to: "/admin" as const, label: "Admin studio", icon: ShieldCheck }]
      : []),
  ];

  function signOut(): void {
    logout();
    navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-900/10">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="hidden text-sm font-bold tracking-[0.18em] text-slate-950 sm:block">
              PASSAGE
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${location.pathname === to ? "bg-slate-100 text-slate-950" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-950">{user.name}</p>
              <p className="text-xs font-medium capitalize text-slate-400">{user.role} account</p>
            </div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800"
              aria-label={`${user.name}'s profile`}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <button
              onClick={signOut}
              className="hidden rounded-xl p-2.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-950 md:block"
              aria-label="Log out"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-xl p-2.5 text-slate-500 md:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-3 md:hidden">
            <nav className="space-y-1" aria-label="Mobile navigation">
              {links.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              ))}
              <button
                onClick={signOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </button>
            </nav>
          </div>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}

export function AuthBrand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-lg shadow-black/10">
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-sm font-bold tracking-[0.18em] text-white">PASSAGE</span>
    </div>
  );
}

export function UserIcon() {
  return <UserRound className="h-4 w-4" aria-hidden="true" />;
}
