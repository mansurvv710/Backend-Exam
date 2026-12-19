import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  Eye,
  MapPin,
  Pencil,
  PenLine,
  Plus,
  Search,
  SearchX,
  Trash2,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useToast } from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  Avatar,
  EmptyState,
  ErrorAlert,
  LoadingBlock,
  Spinner,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from "../components/ui.jsx";

const emptyForm = { name: "", country: "", birthYear: "" };

const sortOptions = [
  { value: "default", label: "Standart tartib" },
  { value: "name-asc", label: "Nomi: A → Z" },
  { value: "name-desc", label: "Nomi: Z → A" },
  { value: "books-desc", label: "Kitoblari: ko'p → kam" },
  { value: "year-asc", label: "Tug'ilgan yil: eski → yangi" },
  { value: "year-desc", label: "Tug'ilgan yil: yangi → eski" },
];

export default function Authors() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadAuthors() {
    try {
      const data = await api.get("/api/authors");
      setAuthors(data || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api.get("/api/authors");
        if (active) setAuthors(data || []);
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
      const target = authors.find((a) => String(a.id) === searchParams.get("edit"));
      if (target) openEdit(target);
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, searchParams, authors]);

  const visibleAuthors = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = authors.filter((a) => {
      if (!q) return true;
      return [a.name, a.country].some((v) => String(v ?? "").toLowerCase().includes(q));
    });
    const byName = (a, b) =>
      (a.name || "").localeCompare(b.name || "", "uz", { sensitivity: "base" });
    switch (sort) {
      case "name-asc":
        list = [...list].sort(byName);
        break;
      case "name-desc":
        list = [...list].sort((a, b) => byName(b, a));
        break;
      case "books-desc":
        list = [...list].sort(
          (a, b) => (b.books?.length || 0) - (a.books?.length || 0)
        );
        break;
      case "year-asc":
        list = [...list].sort(
          (a, b) => (Number(a.birthYear) || 0) - (Number(b.birthYear) || 0)
        );
        break;
      case "year-desc":
        list = [...list].sort(
          (a, b) => (Number(b.birthYear) || 0) - (Number(a.birthYear) || 0)
        );
        break;
      default:
        break;
    }
    return list;
  }, [authors, search, sort]);

  const hasActiveFilters = search.trim() !== "" || sort !== "default";

  function resetFilters() {
    setSearch("");
    setSort("default");
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(author) {
    setEditing(author);
    setForm({
      name: author.name || "",
      country: author.country || "",
      birthYear: author.birthYear ?? "",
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
      name: form.name.trim(),
      country: form.country.trim() || null,
      birthYear: form.birthYear === "" ? null : Number(form.birthYear),
    };
    try {
      if (editing) {
        await api.put(`/api/authors/${editing.id}`, payload);
        toast.show("Muallif yangilandi");
      } else {
        await api.post("/api/authors", payload);
        toast.show("Yangi muallif qo'shildi");
      }
      setModalOpen(false);
      await loadAuthors();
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
      await api.delete(`/api/authors/${deleteTarget.id}`);
      toast.show("Muallif o'chirildi");
      setDeleteTarget(null);
      await loadAuthors();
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
            <PenLine className="h-3.5 w-3.5" />
            Katalog
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Mualliflar
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">Jami {authors.length} ta muallif</p>
        </div>
        <button type="button" onClick={openCreate} className={btnPrimary}>
          <Plus className="h-4 w-4" />
          Yangi muallif
        </button>
      </div>

      <ErrorAlert message={error} />

      {authors.length > 0 && (
        <div
          className="animate-fade-up flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:px-5"
          style={{ animationDelay: "70ms" }}
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Muallif ismi yoki davlat bo'yicha qidirish..."
              aria-label="Mualliflarni qidirish"
              className={`${inputClass} bg-slate-50/60 pl-10 focus:bg-white`}
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <select
                aria-label="Mualliflarni saralash"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={`${inputClass} cursor-pointer appearance-none bg-slate-50/60 pr-9 focus:bg-white`}
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="shrink-0 rounded-xl px-3 py-2.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                Tozalash
              </button>
            )}
          </div>
        </div>
      )}

      {authors.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <EmptyState
            icon={PenLine}
            title="Hali muallif qo'shilmagan"
            text="Yangi muallif tugmasi orqali muallif qo'shing"
          />
        </div>
      ) : visibleAuthors.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <EmptyState
            icon={SearchX}
            title="Muallif topilmadi"
            text="Qidiruv so'zini o'zgartiring yoki filtrlarni tozalang"
            action={
              <button type="button" onClick={resetFilters} className={btnSecondary}>
                Filtrlarni tozalash
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAuthors.map((author, index) => (
            <article
              key={author.id}
              data-author-card
              className="animate-fade-up group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-indigo-50 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

              <div className="relative flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar name={author.name} size="md" className="shadow-md" />
                  <div className="min-w-0">
                    <Link
                      to={`/authors/${author.id}`}
                      className="block truncate font-display text-base font-bold text-slate-900 transition hover:text-indigo-600"
                    >
                      {author.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {author.country || "Davlat ko'rsatilmagan"}
                      </span>
                    </p>
                  </div>
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
                  title="Kitoblari soni"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {author.books?.length || 0}
                </span>
              </div>

              <div className="relative mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                  {author.birthYear ? `${author.birthYear}-yil` : "Yil ko'rsatilmagan"}
                </span>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/authors/${author.id}`}
                    title="Ko'rish"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(author)}
                    title="Tahrirlash"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(author)}
                    title="O'chirish"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Muallifni tahrirlash" : "Yangi muallif"}
        subtitle={
          editing
            ? "Muallif ma'lumotlarini yangilab, saqlang"
            : "Yangi muallif ma'lumotlarini to'ldiring"
        }
        icon={PenLine}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <ErrorAlert message={formError} />

          <div>
            <label className={labelClass} htmlFor="author-name">
              Ism-familiya *
            </label>
            <input
              id="author-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              minLength={3}
              className={inputClass}
              placeholder="Masalan: Alisher Navoiy"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="author-country">
                Davlat
              </label>
              <input
                id="author-country"
                name="country"
                value={form.country}
                onChange={handleChange}
                className={inputClass}
                placeholder="O'zbekiston"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="author-birthYear">
                Tug'ilgan yil
              </label>
              <input
                id="author-birthYear"
                name="birthYear"
                type="number"
                min={1000}
                max={new Date().getFullYear()}
                value={form.birthYear}
                onChange={handleChange}
                className={inputClass}
                placeholder="1441"
              />
            </div>
          </div>

          <div className="-mx-5 -mb-5 mt-1 flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Bekor qilish
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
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
        title="Muallifni o'chirish"
        message={`"${deleteTarget?.name || ""}" muallifini o'chirmoqchimisiz? Uning barcha kitoblari (${
          deleteTarget?.books?.length || 0
        } ta) ham o'chib ketadi.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
