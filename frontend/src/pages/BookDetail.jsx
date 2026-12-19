import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Layers,
  Pencil,
  PenLine,
  Trash2,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useToast } from "../components/Toast.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  Avatar,
  BookCover,
  ErrorAlert,
  LoadingBlock,
  btnSecondary,
  formatPrice,
} from "../components/ui.jsx";

function InfoTile({ icon: Icon, label, value, link }) {
  return (
    <div className="bg-white px-5 py-5 sm:px-6">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <Icon className="h-3.5 w-3.5 text-indigo-500" />
        {label}
      </div>
      <div className="mt-2 text-sm font-semibold text-slate-800">
        {link ? (
          <Link
            to={link}
            className="text-indigo-600 transition hover:text-indigo-700 hover:underline"
          >
            {value}
          </Link>
        ) : (
          value
        )}
      </div>
    </div>
  );
}

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [otherBooks, setOtherBooks] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api.get(`/api/books/${id}`);
        if (active) setBook(data);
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
  }, [id]);

  // Shu muallifning boshqa kitoblari
  useEffect(() => {
    if (!book?.author?.id) {
      setOtherBooks([]);
      return;
    }
    let active = true;
    api
      .get(`/api/authors/${book.author.id}`)
      .then((data) => {
        if (!active) return;
        setOtherBooks((data?.books || []).filter((b) => b.id !== book.id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [book?.id, book?.author?.id]);

  async function handleDelete() {
    if (!book) return;
    setDeleting(true);
    try {
      await api.delete(`/api/books/${book.id}`);
      toast.show("Kitob o'chirildi");
      setDeleteOpen(false);
      navigate("/books", { replace: true });
    } catch (err) {
      toast.show(err.message, "error");
      setDeleting(false);
    }
  }

  if (loading) return <LoadingBlock />;

  if (error || !book) {
    return (
      <div className="space-y-5">
        <Link to="/books" className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </Link>
        <ErrorAlert message={error || "Kitob topilmadi"} />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <Link to="/books" className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/books?edit=${book.id}`} className={btnSecondary}>
            <Pencil className="h-4 w-4" />
            Tahrirlash
          </Link>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition-all duration-200 hover:border-rose-300 hover:bg-rose-50 active:scale-[0.98]"
          >
            <Trash2 className="h-4 w-4" />
            O'chirish
          </button>
        </div>
      </div>

      <section
        className="animate-fade-up overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
        style={{ animationDelay: "60ms" }}
      >
        <div className="relative overflow-hidden bg-linear-to-br from-indigo-50 via-white to-violet-50 px-5 py-7 sm:px-8 sm:py-9">
          <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-violet-200/40 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <BookCover title={book.title} seed={book.id} size="lg" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {book.genre && (
                  <span className="inline-flex items-center rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow-sm shadow-indigo-600/25">
                    {book.genre}
                  </span>
                )}
                {book.year && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    <CalendarDays className="h-3 w-3" />
                    {book.year}-yil
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {book.title}
              </h2>

              {book.author && (
                <Link
                  to={`/authors/${book.author.id}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
                >
                  <Avatar name={book.author.name} size="xs" />
                  {book.author.name}
                </Link>
              )}

              <div className="mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Narxi
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-indigo-600">
                  {formatPrice(book.price)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-px border-t border-slate-100 bg-slate-100 sm:grid-cols-3">
          <InfoTile
            icon={PenLine}
            label="Muallif"
            value={book.author?.name || "-"}
            link={book.author ? `/authors/${book.author.id}` : null}
          />
          <InfoTile icon={BookOpen} label="Janr" value={book.genre || "-"} />
          <InfoTile icon={CalendarDays} label="Chiqarilgan yil" value={book.year || "-"} />
        </div>
      </section>

      {otherBooks.length > 0 && (
        <section className="animate-fade-up" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                Shu muallifning boshqa kitoblari
              </h3>
              <p className="text-xs text-slate-500">
                {book.author?.name} qalamiga mansub boshqa asarlar
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {otherBooks.map((b) => (
              <Link
                key={b.id}
                to={`/books/${b.id}`}
                className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5"
              >
                <BookCover title={b.title} seed={b.id} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-slate-900 transition group-hover:text-indigo-600">
                    {b.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {[b.genre, b.year].filter(Boolean).join(" · ") || "Kitob"}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-indigo-600">
                    {formatPrice(b.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Kitobni o'chirish"
        message={`"${book.title || ""}" kitobini o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
