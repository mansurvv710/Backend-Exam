import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  MapPin,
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
  EmptyState,
  ErrorAlert,
  LoadingBlock,
  btnSecondary,
  formatPrice,
} from "../components/ui.jsx";

export default function AuthorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api.get(`/api/authors/${id}`);
        if (active) setAuthor(data);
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

  async function handleDelete() {
    if (!author) return;
    setDeleting(true);
    try {
      await api.delete(`/api/authors/${author.id}`);
      toast.show("Muallif o'chirildi");
      setDeleteOpen(false);
      navigate("/authors", { replace: true });
    } catch (err) {
      toast.show(err.message, "error");
      setDeleting(false);
    }
  }

  if (loading) return <LoadingBlock />;

  if (error || !author) {
    return (
      <div className="space-y-5">
        <Link to="/authors" className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </Link>
        <ErrorAlert message={error || "Muallif topilmadi"} />
      </div>
    );
  }

  const books = author.books || [];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <Link to="/authors" className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/authors?edit=${author.id}`} className={btnSecondary}>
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
        <div className="relative h-28 overflow-hidden bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-500 sm:h-32">
          <div className="bg-dots-light absolute inset-0 opacity-40" />
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -bottom-16 left-1/4 h-40 w-40 rounded-full bg-sky-300/25 blur-2xl" />
          <PenLine className="absolute right-6 top-1/2 hidden h-16 w-16 -translate-y-1/2 rotate-6 text-white/20 sm:block" />
        </div>

        <div className="relative px-5 pb-6 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="-mt-10 flex sm:-mt-12">
                <Avatar name={author.name} size="lg" className="ring-4 ring-white" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
                {author.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                {author.country || "Davlat ko'rsatilmagan"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700">
                <BookOpen className="h-4 w-4" />
                {books.length} ta kitob
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-600">
                <CalendarDays className="h-4 w-4" />
                {author.birthYear ? `${author.birthYear}-yil` : "Noma'lum"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        style={{ animationDelay: "120ms" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Kitoblari ({books.length} ta)
              </h3>
              <p className="text-xs text-slate-500">Ushbu muallifga tegishli kitoblar</p>
            </div>
          </div>
        </div>

        {books.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Bu muallifning kitoblari yo'q"
            text="Kitoblar bo'limidan yangi kitob qo'shing"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 sm:px-6">Kitob</th>
                  <th className="px-4 py-3.5">Janr</th>
                  <th className="px-4 py-3.5">Yil</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Narx</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.map((book) => (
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

      <ConfirmDialog
        open={deleteOpen}
        title="Muallifni o'chirish"
        message={`"${author.name || ""}" muallifini o'chirmoqchimisiz? Uning barcha kitoblari (${
          books.length
        } ta) ham o'chib ketadi.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
