import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  PenLine,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { usePresence } from "../lib/usePresence.js";
import { Avatar, Kbd, formatLongDate } from "./ui.jsx";
import CommandPalette from "./CommandPalette.jsx";

const pages = {
  "/": { title: "Dashboard", section: "Umumiy ko'rinish" },
  "/books": { title: "Kitoblar", section: "Katalog" },
  "/authors": { title: "Mualliflar", section: "Katalog" },
  "/users": { title: "Foydalanuvchilar", section: "Boshqaruv" },
};

function getPage(pathname) {
  if (pages[pathname]) return pages[pathname];
  if (pathname.startsWith("/books/")) return { title: "Kitob tafsiloti", section: "Kitoblar" };
  if (pathname.startsWith("/authors/")) return { title: "Muallif tafsiloti", section: "Mualliflar" };
  return { title: "Kutubxona", section: "Boshqaruv paneli" };
}

function formatTime(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const drawer = usePresence(open, 250);
  const [counts, setCounts] = useState({ books: null, authors: null, users: null });
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();
  const page = getPage(location.pathname);
  const isAdmin = user?.role === "admin";

  // Tirik soat
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Marshrut o'zgarganda mobil menyuni yopish
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Sidebar hisoblagichlari
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/books"),
      api.get("/api/authors"),
      isAdmin ? api.get("/api/users") : Promise.resolve([]),
    ])
      .then(([booksData, authorsData, usersData]) => {
        if (!active) return;
        setCounts({
          books: (booksData || []).length,
          authors: (authorsData || []).length,
          users: (usersData || []).length,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname, isAdmin]);

  // Ctrl/⌘+K va "/" tezkor qidiruvni ochish
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = document.activeElement;
        const tag = el?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
        if (paletteOpen) return;
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen]);

  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/books", label: "Kitoblar", icon: BookOpen, count: counts.books },
    { to: "/authors", label: "Mualliflar", icon: PenLine, count: counts.authors },
    ...(isAdmin
      ? [{ to: "/users", label: "Foydalanuvchilar", icon: Users, count: counts.users }]
      : []),
  ];

  const sidebarContent = (
    <div className="relative flex h-full flex-col overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-blue-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative flex items-center gap-3 px-5 pb-4 pt-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-violet-500 shadow-lg shadow-blue-500/30">
          <Library className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="font-display text-lg font-extrabold leading-tight tracking-tight text-white">
            Kutubxona
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
            Boshqaruv paneli
          </p>
        </div>
      </div>

      <div className="relative px-3 pb-1">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setPaletteOpen(true);
          }}
          aria-label="Tezkor qidiruv"
          className="group flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-400 transition hover:border-indigo-400/30 hover:bg-white/[0.08] hover:text-slate-200"
        >
          <Search className="h-4 w-4 text-slate-500 transition group-hover:text-indigo-300" />
          <span className="flex-1 text-left">Tezkor qidiruv...</span>
          <Kbd className="border-white/10 bg-white/[0.06] text-slate-400 shadow-none">Ctrl K</Kbd>
        </button>
      </div>

      <div className="relative px-5 pt-3">
        <div className="h-px w-full bg-linear-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <p className="relative px-5 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Menyu
      </p>

      <nav className="relative flex-1 space-y-1.5 overflow-y-auto px-3">
        {links.map(({ to, label, icon: Icon, end, count }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/40"
                  : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[18px] w-[18px] transition ${
                    isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"
                  }`}
                />
                <span className="flex-1">{label}</span>
                {typeof count === "number" && (
                  <span
                    aria-hidden="true"
                    className={`min-w-[22px] rounded-lg px-1.5 py-0.5 text-center text-[11px] font-bold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white/[0.06] text-slate-400 group-hover:bg-white/10 group-hover:text-slate-200"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="relative space-y-2.5 p-3">
        <div className="flex items-center justify-between rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2">
          <span className="flex items-center gap-2 text-[11px] font-medium text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Tizim faol
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            v1.0
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} size="md" className="ring-2 ring-white/10" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
                {isAdmin && (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
                )}
              </div>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Chiqish
          </button>
        </div>
        <p className="text-center text-[11px] text-slate-600">
          © {new Date().getFullYear()} Kutubxona
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f5fb] text-slate-900">
      {/* Marshrut o'zgarishida yuqori progress chizig'i */}
      <div
        key={location.key}
        className="route-progress pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-linear-to-r from-blue-500 via-indigo-500 to-violet-500"
      />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] border-r border-white/5 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobil drawer */}
      {drawer.mounted && (
        <div
          className={`fixed inset-0 z-40 lg:hidden ${drawer.closing ? "pointer-events-none" : ""}`}
        >
          <div
            className={`${
              drawer.closing ? "animate-overlay-out" : "animate-overlay-in"
            } absolute inset-0 bg-slate-950/60 backdrop-blur-sm`}
            onClick={drawer.closing ? undefined : () => setOpen(false)}
          />
          <aside
            className={`${
              drawer.closing ? "animate-slide-out-left" : "animate-slide-in-left"
            } absolute inset-y-0 left-0 w-[272px] shadow-2xl`}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-6 z-10 rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Yopish"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-[272px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:bg-slate-50 lg:hidden"
                aria-label="Menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 sm:flex">
                  <span>Kutubxona</span>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-indigo-600">{page.section}</span>
                </p>
                <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  {page.title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Global qidiruv"
                className="hidden items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 py-2 pl-3 pr-2 text-xs font-medium text-slate-400 shadow-sm transition hover:border-indigo-200 hover:bg-white hover:text-slate-600 md:flex lg:w-[210px] xl:w-[250px]"
              >
                <Search className="h-4 w-4 shrink-0 text-indigo-500" />
                <span className="flex-1 text-left">Qidirish...</span>
                <Kbd>Ctrl K</Kbd>
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Global qidiruv"
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 md:hidden"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>

              <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-500 shadow-sm xl:flex">
                <CalendarDays className="h-4 w-4 text-indigo-500" />
                <span>{formatLongDate(now)}</span>
                <span className="h-3.5 w-px bg-slate-200" />
                <span className="font-semibold tabular-nums text-slate-700">
                  {formatTime(now)}
                </span>
              </div>

              <div className="hidden h-8 w-px bg-slate-200 sm:block xl:hidden" />
              <div className="flex items-center gap-2.5">
                <Avatar name={user?.name} size="sm" />
                <div className="hidden leading-tight sm:block">
                  <p className="max-w-[150px] truncate text-sm font-semibold text-slate-800">
                    {user?.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isAdmin ? "Administrator" : "Kutubxonachi"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-7 sm:py-7 lg:px-9 lg:py-8">
          <div className="mx-auto flex min-h-full w-full max-w-[1320px] flex-col">
            <div className="flex-1">
              <Outlet />
            </div>
            <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200/70 pt-5 text-xs text-slate-400 sm:flex-row">
              <p>© {new Date().getFullYear()} Kutubxona boshqaruv tizimi</p>
              <p className="flex items-center gap-1.5">
                Tezkor qidiruv
                <Kbd>Ctrl</Kbd>
                <span>+</span>
                <Kbd>K</Kbd>
              </p>
            </footer>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
