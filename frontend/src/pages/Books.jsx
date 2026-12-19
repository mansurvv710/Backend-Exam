import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  ChevronDown,
  Eye,
  Pencil,
  Plus,
  Search,
  SearchX,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useToast } from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  BookCover,
  EmptyState,
  ErrorAlert,
  LoadingBlock,
  Spinner,
  btnPrimary,
  btnSecondary,
  formatPrice,
  inputClass,
  labelClass,
} from "../components/ui.jsx";

const emptyForm = { title: "", genre: "", year: "", price: "", authorId: "" };

const sortOptions = [
  { value: "default", label: "Standart tartib" },
  { value: "title-asc", label: "Nomi: A → Z" },
  { value: "title-desc", label: "Nomi: Z → A" },
  { value: "price-asc", label: "Narx: arzon → qimmat" },
  { value: "price-desc", label: "Narx: qimmat → arzon" },
  { value: "year-desc", label: "Yil: yangi → eski" },
  { value: "year-asc", label: "Yil: eski → yangi" },
];

export default function Books() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("all");
  const [sort, setSort] = useState("default");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadBooks() {
    try {
      const data = await api.get("/api/books");
      setBooks(data || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [booksData, authorsData] = await Promise.all([
          api.get("/api/books"),
          api.get("/api/authors"),
        ]);
        if (!active) return;
        setBooks(booksData || []);
        setAuthors(authorsData || []);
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

  // Dashboard / command palette'dan "?new=1" yoki "?edit=ID" bilan kelganda modalni ochish
  useEffect(() => {
    if (loading) return;
    if (searchParams.get("new") === "1") {
      openCreate();
      setSearchParams({}, { replace: true });
    } else if (searchParams.get("edit")) {
      const target = books.find((b) => String(b.id) === searchParams.get("edit"));
      if (target) openEdit(target);
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, searchParams, books]);

  const genres = useMemo(
    () =>
      [...new Set(books.map((b) => (b.genre || "").trim()).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, "uz")
      ),
    [books]
  );

  const visibleBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = books.filter((b) => {
      if (genre !== "all" && (b.genre || "").trim() !== genre) return false;
      if (!q) return true;
      return [b.title, b.author?.name, b.genre].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      );
    });
    const byTitle = (a, b) =>
      (a.title || "").localeCompare(b.title || "", "uz", { sensitivity: "base" });
    switch (sort) {
      case "title-asc":
        list = [...list].sort(byTitle);
        break;
      case "title-desc":
        list = [...list].sort((a, b) => byTitle(b, a));
        break;
      case "price-asc":
        list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price-desc":
        list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "year-desc":
        list = [...list].sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
        break;
      case "year-asc":
        list = [...list].sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0));
        break;
      default:
        break;
    }
    return list;
  }, [books, search, genre, sort]);

  const hasActiveFilters = search.trim() !== "" || genre !== "all" || sort !== "default";

  function resetFilters() {
    setSearch("");
    setGenre("all");
    setSort("default");
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, authorId: authors[0] ? String(authors[0].id) : "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(book) {
    setEditing(book);
    setForm({
      title: book.title || "",
      genre: book.genre || "",
      year: book.year ?? "",
      price: book.price ?? "",
      authorId: book.authorId ? String(book.authorId) : "",
    });
    setFormError("");
    setModalOpen(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      genre: form.genre.trim() || null,
      year: form.year === "" ? null : Number(form.year),
      price: form.price === "" ? 0 : Number(form.price),
      authorId: Number(form.authorId),
    };
    try {
      if (editing) {
        await api.put(`/api/books/${editing.id}`, payload);
        toast.show("Kitob yangilandi");
      } else {
        await api.post("/api/books", payload);
        toast.show("Yangi kitob qo'shildi");
      }
      setModalOpen(false);
      await loadBooks();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/books/${deleteTarget.id}`);
      toast.show("Kitob o'chirildi");
      setDeleteTarget(null);
      await loadBooks();
    } catch (err) {
      toast.show(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <LoadingBlock />;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <BookOpen className="h-3.5 w-3.5" />
            Katalog
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Kitoblar
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">Jami {books.length} ta kitob</p>
        </div>
        <button type="button" onClick={openCreate} className={btnPrimary}>
          <Plus className="h-4 w-4" />
          Yangi kitob
        </button>
      </div>

      <ErrorAlert message={error} />

      <div
        className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        style={{ animationDelay: "80ms" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-base font-bold text-slate-900">
              Kitoblar ro'yxati
            </h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {books.length} ta
            </span>
          </div>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Kitob nomini bosib tafsilotni ko'ring
          </span>
        </div>

        {books.length > 0 && (
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Kitob nomi, muallif yoki janr..."
                aria-label="Kitoblarni qidirish"
                className={`${inputClass} bg-white pl-10`}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative sm:w-44">
                <select
                  aria-label="Janr bo'yicha filtrlash"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className={`${inputClass} cursor-pointer appearance-none bg-white pr-9`}
                >
                  <option value="all">Barcha janrlar</option>
                  {genres.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              <div className="relative sm:w-52">
                <select
                  aria-label="Saralash"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className={`${inputClass} cursor-pointer appearance-none bg-white pr-9`}
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>
        )}

        {hasActiveFilters && books.length > 0 && visibleBooks.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100/70 bg-indigo-50/40 px-5 py-2.5 text-xs text-slate-500 sm:px-6">
            <span>
              Natija:{" "}
              <b className="font-semibold text-slate-700">{visibleBooks.length} ta</b> kitob
              topildi (jami {books.length} tadan)
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
            >
              Filtrlarni tozalash
            </button>
          </div>
        )}

        {books.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Hali kitob qo'shilmagan"
            text="Yangi kitob tugmasi orqali birinchi kitobni qo'shing"
          />
        ) : visibleBooks.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Hech narsa topilmadi"
            text="Qidiruv so'zini o'zgartiring yoki filtrlarni tozalang"
            action={
              <button type="button" onClick={resetFilters} className={btnSecondary}>
                Filtrlarni tozalash
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 sm:px-6">Kitob</th>
                  <th className="px-4 py-3.5">Muallif</th>
                  <th className="px-4 py-3.5">Janr</th>
                  <th className="px-4 py-3.5">Yil</th>
                  <th className="px-4 py-3.5">Narx</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleBooks.map((book) => (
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
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-800">
                      {formatPrice(book.price)}
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/books/${book.id}`}
                          title="Ko'rish"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(book)}
                          title="Tahrirlash"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          title="O'chirish"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Kitobni tahrirlash" : "Yangi kitob"}
        subtitle={
          editing
            ? "Kitob ma'lumotlarini yangilab, saqlang"
            : "Yangi kitob ma'lumotlarini to'ldiring"
        }
        icon={editing ? Pencil : BookOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <ErrorAlert message={formError} />

          {authors.length === 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p>
                Avval muallif qo'shishingiz kerak.{" "}
                <Link
                  to="/authors"
                  className="font-semibold underline underline-offset-2 hover:text-amber-900"
                >
                  Mualliflar bo'limiga o'tish
                </Link>
              </p>
            </div>
          )}

          <div>
            <label className={labelClass} htmlFor="book-title">
              Kitob nomi *
            </label>
            <input
              id="book-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength={2}
              className={inputClass}
              placeholder="Masalan: Xamsa"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="book-author">
                Muallif *
              </label>
              <select
                id="book-author"
                name="authorId"
                value={form.authorId}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="" disabled>
                  Muallifni tanlang
                </option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="book-genre">
                Janr
              </label>
              <input
                id="book-genre"
                name="genre"
                value={form.genre}
                onChange={handleChange}
                className={inputClass}
                placeholder="Masalan: Roman"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="book-year">
                Yil
              </label>
              <input
                id="book-year"
                name="year"
                type="number"
                min={1000}
                max={new Date().getFullYear()}
                value={form.year}
                onChange={handleChange}
                className={inputClass}
                placeholder="1483"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="book-price">
                Narx
              </label>
              <div className="relative">
                <input
                  id="book-price"
                  name="price"
                  type="number"
                  min={0}
                  step="any"
                  value={form.price}
                  onChange={handleChange}
                  className={`${inputClass} pr-16`}
                  placeholder="120000"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  so'm
                </span>
              </div>
            </div>
          </div>

          <div className="-mx-5 -mb-5 mt-1 flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Bekor qilish
            </button>
            <button type="submit" disabled={saving || authors.length === 0} className={btnPrimary}>
              {saving ? (
                <>
                  <Spinner className="h-4 w-4 text-white" />
                  Saqlanmoqda...
                </>
              ) : editing ? (
                "Saqlash"
              ) : (
                "Qo'shish"
              )}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Kitobni o'chirish"
        message={`"${deleteTarget?.title || ""}" kitobini o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
