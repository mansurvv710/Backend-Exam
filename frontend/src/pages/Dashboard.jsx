import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  PenLine,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import {
  Avatar,
  BookCover,
  EmptyState,
  ErrorAlert,
  LoadingBlock,
  formatLongDate,
  formatPrice,
} from "../components/ui.jsx";

const statConfig = [
  {
    key: "books",
    label: "Kitoblar",
    icon: BookOpen,
    tile: "from-blue-500 to-indigo-600 shadow-blue-500/25",
    glow: "bg-blue-500/10",
    caption: "Katalogdagi jami kitoblar",
    to: "/books",
  },
  {
    key: "authors",
    label: "Mualliflar",
    icon: PenLine,
    tile: "from-emerald-500 to-teal-600 shadow-emerald-500/25",
    glow: "bg-emerald-500/10",
    caption: "Ro'yxatdagi mualliflar",
    to: "/authors",
  },
  {
    key: "users",
    label: "Foydalanuvchilar",
    icon: Users,
    tile: "from-violet-500 to-fuchsia-600 shadow-violet-500/25",
    glow: "bg-violet-500/10",
    caption: "Tizim foydalanuvchilari",
    to: "/users",
  },
];

const barColors = [
  "bg-indigo-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
];

export default function Dashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [booksData, authorsData, usersData] = await Promise.all([
          api.get("/api/books"),
          api.get("/api/authors"),
          api.get("/api/users"),
        ]);
        if (!active) return;
        setBooks(booksData || []);
        setAuthors(authorsData || []);
        setUsers(usersData || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingBlock />;

  const counts = { books: books.length, authors: authors.length, users: users.length };
  const recent = [...books].sort((a, b) => b.id - a.id).slice(0, 5);

  const genreCounts = {};
  for (const book of books) {
    const key = book.genre?.trim() || "Boshqa";
    genreCounts[key] = (genreCounts[key] || 0) + 1;
  }
  const genreStats = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxGenre = genreStats[0]?.[1] || 1;

  const topAuthors = [...authors]
    .sort((a, b) => (b.books?.length || 0) - (a.books?.length || 0))
    .slice(0, 4);
  const maxAuthorBooks = topAuthors[0]?.books?.length || 1;

  // Katalog ma'lumotlari to'liqligi ko'rsatkichi
  const totalBooks = books.length;
  const fieldPct = (fn) =>
    totalBooks ? Math.round((books.filter(fn).length / totalBooks) * 100) : 0;
  const qualityItems = [
    { label: "Janr", value: fieldPct((b) => b.genre && String(b.genre).trim()) },
    { label: "Yil", value: fieldPct((b) => b.year !== null && b.year !== undefined && b.year !== "") },
    { label: "Narx", value: fieldPct((b) => b.price !== null && b.price !== undefined && b.price !== "") },
  ];
  const overallQuality = totalBooks
    ? Math.round(qualityItems.reduce((sum, item) => sum + item.value, 0) / qualityItems.length)
    : 0;

  const firstName = (user?.name || "").trim().split(/\s+/)[0] || "Foydalanuvchi";
  const today = formatLongDate(new Date());

  return (
    <div className="space-y-6 sm:space-y-7">
      <ErrorAlert message={error} />

      {/* Hero banner */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-7 text-white shadow-xl shadow-slate-950/10 sm:px-8 sm:py-8">
        <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="animate-float pointer-events-none absolute right-10 top-8 hidden h-24 w-24 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm xl:block" />
        <div className="animate-float-delayed pointer-events-none absolute right-28 top-24 hidden h-14 w-14 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm xl:block" />
        <BookOpen className="pointer-events-none absolute -bottom-6 right-4 hidden h-44 w-44 rotate-12 text-white/[0.05] sm:block" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Boshqaruv paneli
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Xayrli kun, {firstName}!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              Kutubxona holati bilan tanishing va bugungi ishlarni davom ettiring.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-slate-300">
              <CalendarDays className="h-4 w-4 text-blue-300" />
              Bugun · {today}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/books?new=1"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-blue-50 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Kitob qo'shish
            </Link>
            <Link
              to="/authors?new=1"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/[0.12] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Muallif qo'shish
            </Link>
          </div>
        </div>
      </section>

      {/* Stats header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Umumiy holat
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Kutubxona statistikasi va oxirgi kitoblar
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statConfig.map(({ key, label, icon: Icon, tile, glow, caption, to }, index) => (
          <div
            key={key}
            className="animate-fade-up group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 sm:p-6"
            style={{ animationDelay: `${80 + index * 70}ms` }}
          >
            <div
              className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${glow} blur-2xl`}
            />
            <div className="relative flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br ${tile} text-white shadow-lg`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <Link
                to={to}
                aria-label={`${label} sahifasiga o'tish`}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-50 hover:text-indigo-600"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative mt-5">
              <p
                data-stat={key}
                className="font-display text-3xl font-extrabold tracking-tight text-slate-900"
              >
                {counts[key]}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-700">{label}</p>
              <p className="mt-0.5 text-xs text-slate-400">{caption}</p>
            </div>
          </div>
        ))}

        {/* Katalog sifati kartasi */}
        <div
          className="animate-fade-up group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 sm:p-6"
          style={{ animationDelay: "290ms" }}
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-indigo-500/10 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-slate-800 to-slate-950 text-white shadow-lg shadow-slate-900/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sifat
            </span>
          </div>
          <p className="relative mt-5 text-sm font-semibold text-slate-700">
            Ma'lumotlar to'liqligi
          </p>
          <p className="relative mt-0.5 text-xs text-slate-400">
            Janr, yil va narx to'ldirilganligi
          </p>
          <div className="relative mt-4 flex items-center gap-4">
            <div
              className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full"
              style={{
                background: `conic-gradient(#6366f1 ${overallQuality * 3.6}deg, #e2e8f0 0deg)`,
              }}
            >
              <div className="grid h-[60px] w-[60px] place-items-center rounded-full bg-white shadow-sm">
                <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  {overallQuality}%
                </span>
              </div>
            </div>
            <ul className="min-w-0 flex-1 space-y-2">
              {qualityItems.map((q) => (
                <li key={q.label} className="flex items-center gap-2">
                  <span className="w-9 shrink-0 text-[11px] font-medium text-slate-500">
                    {q.label}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <span
                      className="block h-full rounded-full bg-linear-to-r from-blue-500 to-indigo-500"
                      style={{ width: `${q.value}%` }}
                    />
                  </span>
                  <span className="w-8 shrink-0 text-right text-[11px] font-semibold tabular-nums text-slate-700">
                    {q.value}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent books */}
        <section
          className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm xl:col-span-2"
          style={{ animationDelay: "260ms" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Oxirgi qo'shilgan kitoblar
                </h3>
                <p className="text-xs text-slate-500">Eng so'nggi 5 ta kitob</p>
              </div>
            </div>
            <Link
              to="/books"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 hover:text-indigo-700"
            >
              Barchasi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Hali kitob yo'q"
              text="Kitoblar bo'limidan yangi kitob qo'shing"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 sm:px-6">Kitob</th>
                    <th className="px-4 py-3">Muallif</th>
                    <th className="px-4 py-3">Janr</th>
                    <th className="px-4 py-3">Yil</th>
                    <th className="px-5 py-3 text-right sm:px-6">Narx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recent.map((book) => (
                    <tr key={book.id} className="group transition-colors hover:bg-indigo-50/30">
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <BookCover title={book.title} seed={book.id} size="sm" />
                          <div className="min-w-0">
                            <Link
                              to={`/books/${book.id}`}
                              className="line-clamp-1 font-semibold text-slate-800 transition group-hover:text-indigo-600"
                            >
                              {book.title}
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {book.author?.name || "-"}
                      </td>
                      <td className="px-4 py-3.5">
                        {book.genre ? (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                            {book.genre}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{book.year || "-"}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-slate-800 sm:px-6">
                        {formatPrice(book.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Side cards */}
        <div className="space-y-6">
          <section
            className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            style={{ animationDelay: "320ms" }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Janrlar taqsimoti
                </h3>
                <p className="text-xs text-slate-500">Kitoblar janri bo'yicha</p>
              </div>
            </div>

            {genreStats.length === 0 ? (
              <p className="mt-5 rounded-xl bg-slate-50 px-4 py-5 text-center text-sm text-slate-400">
                Ma'lumot yo'q
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {genreStats.map(([genre, count], index) => (
                  <li key={genre}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{genre}</span>
                      <span className="text-xs font-semibold text-slate-500">{count} ta</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${barColors[index % barColors.length]} transition-all duration-700`}
                        style={{
                          width: `${Math.max(8, Math.round((count / maxGenre) * 100))}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            style={{ animationDelay: "380ms" }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <PenLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Yetakchi mualliflar
                </h3>
                <p className="text-xs text-slate-500">Kitoblari soni bo'yicha</p>
              </div>
            </div>

            {topAuthors.length === 0 ? (
              <p className="mt-5 rounded-xl bg-slate-50 px-4 py-5 text-center text-sm text-slate-400">
                Mualliflar yo'q
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {topAuthors.map((author) => {
                  const count = author.books?.length || 0;
                  return (
                    <li key={author.id}>
                      <Link to={`/authors/${author.id}`} className="group flex items-center gap-3">
                        <Avatar name={author.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-slate-700 transition group-hover:text-indigo-600">
                              {author.name}
                            </p>
                            <span className="shrink-0 text-xs font-semibold text-slate-500">
                              {count} ta kitob
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500"
                              style={{
                                width: `${
                                  count ? Math.max(10, Math.round((count / maxAuthorBooks) * 100)) : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
