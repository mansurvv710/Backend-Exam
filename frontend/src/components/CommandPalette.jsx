import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CornerDownLeft,
  LayoutDashboard,
  LogOut,
  PenLine,
  Plus,
  Search,
  SearchX,
  Users as UsersIcon,
  X,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { usePresence } from "../lib/usePresence.js";
import { Avatar, BookCover, Kbd } from "./ui.jsx";

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const { mounted, closing } = usePresence(open, 200);

  // Ochilganda ma'lumot yuklash, fokus va scroll lock
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    let active = true;
    Promise.all([api.get("/api/books"), api.get("/api/authors")])
      .then(([booksData, authorsData]) => {
        if (!active) return;
        setBooks(booksData || []);
        setAuthors(authorsData || []);
      })
      .catch(() => {});
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 60);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (...values) =>
      !q || values.some((v) => String(v ?? "").toLowerCase().includes(q));
    const isAdmin = user?.role === "admin";

    const pages = [
      {
        id: "page-dashboard",
        group: "Sahifalar",
        label: "Dashboard",
        hint: "Umumiy ko'rinish va statistika",
        icon: LayoutDashboard,
        run: () => navigate("/"),
      },
      {
        id: "page-books",
        group: "Sahifalar",
        label: "Kitoblar",
        hint: "Katalog va kitoblar ro'yxati",
        icon: BookOpen,
        run: () => navigate("/books"),
      },
      {
        id: "page-authors",
        group: "Sahifalar",
        label: "Mualliflar",
        hint: "Mualliflar bazasi",
        icon: PenLine,
        run: () => navigate("/authors"),
      },
      ...(isAdmin
        ? [
            {
              id: "page-users",
              group: "Sahifalar",
              label: "Foydalanuvchilar",
              hint: "Hisoblar va rollar",
              icon: UsersIcon,
              run: () => navigate("/users"),
            },
          ]
        : []),
    ].filter((p) => match(p.label, p.hint));

    const actions = [
      {
        id: "act-new-book",
        group: "Amallar",
        label: "Yangi kitob qo'shish",
        hint: "Kitob qo'shish formasini ochish",
        icon: Plus,
        run: () => navigate("/books?new=1"),
      },
      {
        id: "act-new-author",
        group: "Amallar",
        label: "Yangi muallif qo'shish",
        hint: "Muallif qo'shish formasini ochish",
        icon: Plus,
        run: () => navigate("/authors?new=1"),
      },
      {
        id: "act-logout",
        group: "Amallar",
        label: "Tizimdan chiqish",
        hint: "Hisobdan xavfsiz chiqish",
        icon: LogOut,
        run: () => logout(),
      },
    ].filter((a) => match(a.label, a.hint));

    const bookItems = (q
      ? books.filter((b) => match(b.title, b.author?.name, b.genre))
      : books
    )
      .slice(0, q ? 8 : 3)
      .map((b) => ({
        id: `book-${b.id}`,
        group: "Kitoblar",
        kind: "book",
        label: b.title,
        hint: [b.author?.name, b.year].filter(Boolean).join(" · ") || "Kitob tafsiloti",
        seed: b.id,
        run: () => navigate(`/books/${b.id}`),
      }));

    const authorItems = (q
      ? authors.filter((a) => match(a.name, a.country))
      : authors
    )
      .slice(0, q ? 6 : 3)
      .map((a) => ({
        id: `author-${a.id}`,
        group: "Mualliflar",
        kind: "author",
        label: a.name,
        hint: `${a.country || "Davlat ko'rsatilmagan"} · ${a.books?.length || 0} ta kitob`,
        run: () => navigate(`/authors/${a.id}`),
      }));

    const all = [
      ...pages.map((p) => ({ ...p, kind: "icon" })),
      ...actions.map((a) => ({ ...a, kind: "icon" })),
      ...bookItems,
      ...authorItems,
    ];
    return all.map((item, index) => ({ ...item, index }));
  }, [query, books, authors, user, navigate, logout]);

  function runItem(item) {
    if (!item) return;
    onClose();
    item.run();
  }

  // Klaviatura boshqaruvi
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        runItem(items[activeIndex]);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, items, activeIndex, onClose]);

  // Aktiv elementni ko'rinish maydoniga surish
  useEffect(() => {
    if (!open) return;
    const el = document.getElementById(`cmdk-${items[activeIndex]?.id}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, items]);

  if (!mounted) return null;

  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) last.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center p-4 pt-[9vh] sm:pt-[12vh] ${
        closing ? "pointer-events-none" : ""
      }`}
      onMouseDown={closing ? undefined : onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tezkor qidiruv"
    >
      <div
        className={`${
          closing ? "animate-overlay-out" : "animate-overlay-in"
        } absolute inset-0 bg-slate-950/60 backdrop-blur-sm`}
      />
      <div
        className={`${
          closing ? "animate-scale-out" : "animate-scale-in"
        } relative flex max-h-[76vh] w-full max-w-[660px] flex-col overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl shadow-slate-950/25`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25">
            <Search className="h-4 w-4" />
          </div>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Sahifa, kitob yoki muallif qidiring..."
            aria-label="Qidiruv maydoni"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-50 to-violet-50 text-indigo-500 ring-1 ring-indigo-100">
                <SearchX className="h-6 w-6" />
              </div>
              <p className="font-display text-base font-bold text-slate-800">
                Hech narsa topilmadi
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                "{query.trim()}" bo'yicha natija yo'q. Boshqa so'z bilan urinib ko'ring.
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.name} className="mb-1">
                <p className="px-3 pb-1.5 pt-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  {group.name}
                </p>
                <ul>
                  {group.items.map((item) => {
                    const active = item.index === activeIndex;
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <button
                          id={`cmdk-${item.id}`}
                          type="button"
                          onMouseEnter={() => setActiveIndex(item.index)}
                          onClick={() => runItem(item)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                            active ? "bg-indigo-50/80" : "hover:bg-slate-50"
                          }`}
                        >
                          {item.kind === "book" ? (
                            <BookCover title={item.label} seed={item.seed} size="sm" />
                          ) : item.kind === "author" ? (
                            <Avatar name={item.label} size="sm" />
                          ) : (
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                                active
                                  ? "bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-sm font-semibold ${
                                active ? "text-indigo-700" : "text-slate-800"
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-slate-400">
                              {item.hint}
                            </span>
                          </span>
                          {active && (
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-indigo-500" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> tanlash
            </span>
            <span className="flex items-center gap-1">
              <Kbd>
                <CornerDownLeft className="h-3 w-3" />
              </Kbd>
              ochish
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Kbd>esc</Kbd> yopish
          </span>
        </div>
      </div>
    </div>
  );
}
