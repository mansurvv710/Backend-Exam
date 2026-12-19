import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  SearchX,
  ShieldCheck,
  Trash2,
  Users as UsersIcon,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { useToast } from "../components/Toast.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  Avatar,
  EmptyState,
  ErrorAlert,
  LoadingBlock,
  RoleBadge,
  btnSecondary,
  formatDate,
  inputClass,
} from "../components/ui.jsx";

const roleFilters = [
  { value: "all", label: "Barchasi" },
  { value: "admin", label: "Admin" },
  { value: "librarian", label: "Kutubxonachi" },
];

export default function Users() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadUsers() {
    try {
      const data = await api.get("/api/users");
      setUsers(data || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api.get("/api/users");
        if (active) setUsers(data || []);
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

  const roleCounts = useMemo(() => {
    const counts = { all: users.length, admin: 0, librarian: 0 };
    for (const u of users) {
      if (u.role === "admin") counts.admin++;
      else counts.librarian++;
    }
    return counts;
  }, [users]);

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return [u.name, u.email].some((v) => String(v ?? "").toLowerCase().includes(q));
    });
  }, [users, search, roleFilter]);

  const hasActiveFilters = search.trim() !== "" || roleFilter !== "all";

  function resetFilters() {
    setSearch("");
    setRoleFilter("all");
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/users/${deleteTarget.id}`);
      toast.show("Foydalanuvchi o'chirildi");
      setDeleteTarget(null);
      await loadUsers();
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
            <UsersIcon className="h-3.5 w-3.5" />
            Boshqaruv
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Foydalanuvchilar
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Jami {users.length} ta foydalanuvchi
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700">
          <ShieldCheck className="h-4 w-4" />
          Faqat administrator uchun
        </span>
      </div>

      <ErrorAlert message={error} />

      <div
        className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        style={{ animationDelay: "80ms" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <UsersIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Tizim foydalanuvchilari
              </h3>
              <p className="text-xs text-slate-500">Rol va ro'yxatdan o'tgan sana</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">
              Admin: {roleCounts.admin}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
              Kutubxonachi: {roleCounts.librarian}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki email bo'yicha qidirish..."
              aria-label="Foydalanuvchilarni qidirish"
              className={`${inputClass} bg-white pl-10`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1">
            {roleFilters.map((role) => {
              const active = roleFilter === role.value;
              return (
                <button
                  key={role.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleFilter(role.value)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/25"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                  }`}
                >
                  {role.label}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {roleCounts[role.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {users.length === 0 ? (
          <EmptyState icon={UsersIcon} title="Foydalanuvchilar yo'q" />
        ) : visibleUsers.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Foydalanuvchi topilmadi"
            text="Qidiruv so'zini o'zgartiring yoki filtrlarni tozalang"
            action={
              <button type="button" onClick={resetFilters} className={btnSecondary}>
                Filtrlarni tozalash
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 sm:px-6">Foydalanuvchi</th>
                  <th className="px-4 py-3.5">Rol</th>
                  <th className="px-4 py-3.5">Ro'yxatdan o'tgan</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} size="sm" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-semibold text-slate-800">
                              <span className="truncate">{u.name}</span>
                              {isSelf && (
                                <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                                  siz
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(u.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(u)}
                            title={isSelf ? "O'zingizni o'chira olmaysiz" : "O'chirish"}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Foydalanuvchini o'chirish"
        message={`"${deleteTarget?.name || ""}" (${deleteTarget?.email || ""}) foydalanuvchisini o'chirmoqchimisiz?`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
