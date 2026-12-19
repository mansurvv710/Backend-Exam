import { AlertCircle, BookOpen, Inbox, Loader2 } from "lucide-react";

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

export const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:from-blue-700 hover:to-indigo-700 hover:shadow-blue-600/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:active:scale-100";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export function Spinner({ className = "h-5 w-5 text-indigo-600" }) {
  return <Loader2 className={`animate-spin ${className}`} />;
}

export function LoadingBlock({ text = "Yuklanmoqda..." }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">{text}</span>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="skeleton h-3.5 w-24 rounded-full" />
          <div className="skeleton h-8 w-48 rounded-lg" />
        </div>
        <div className="skeleton h-11 w-36 rounded-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton h-72 rounded-2xl" />
    </div>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}

export function EmptyState({ title, text, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-50 to-violet-50 text-indigo-500 ring-1 ring-indigo-100">
        <Icon className="h-7 w-7" />
      </div>
      <p className="font-display text-base font-bold text-slate-800">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Kbd({ children, className = "" }) {
  return (
    <kbd
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-slate-200 bg-white px-1.5 font-sans text-[10px] font-semibold text-slate-500 shadow-[0_1px_0_rgba(15,23,42,0.06)] ${className}`}
    >
      {children}
    </kbd>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        isAdmin ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isAdmin ? "bg-indigo-500" : "bg-slate-400"}`}
      />
      {isAdmin ? "Admin" : "Kutubxonachi"}
    </span>
  );
}

function hashString(value) {
  let hash = 0;
  const str = String(value ?? "");
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const avatarPalettes = [
  "from-blue-500 to-indigo-600",
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-sky-600",
];

const avatarSizes = {
  xs: "h-7 w-7 rounded-full text-[10px]",
  sm: "h-9 w-9 rounded-full text-xs",
  md: "h-11 w-11 rounded-full text-sm",
  lg: "h-20 w-20 rounded-2xl text-2xl shadow-lg",
};

export function Avatar({ name = "", size = "md", className = "" }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";
  const palette = avatarPalettes[hashString(name) % avatarPalettes.length];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-linear-to-br font-display font-bold text-white ${palette} ${avatarSizes[size]} ${className}`}
    >
      {initials}
    </span>
  );
}

const coverPalettes = [
  "from-blue-500 to-indigo-700",
  "from-violet-500 to-purple-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-700",
  "from-cyan-500 to-blue-700",
];

const coverSizes = {
  sm: "h-12 w-9 rounded-lg",
  md: "h-16 w-12 rounded-xl",
  lg: "h-32 w-24 rounded-2xl",
};

const coverIconSizes = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-11 w-11",
};

export function BookCover({ title = "", seed, size = "sm", className = "" }) {
  const palette = coverPalettes[hashString(seed ?? title) % coverPalettes.length];
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br text-white shadow-md ${palette} ${coverSizes[size]} ${className}`}
      aria-hidden="true"
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-black/20" />
      <span className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-white/20" />
      <BookOpen className={`${coverIconSizes[size]} relative drop-shadow`} />
    </div>
  );
}

const uzMonths = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

export function formatLongDate(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return `${d.getDate()}-${uzMonths[d.getMonth()]}, ${d.getFullYear()}`;
}

export function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}.${d.getFullYear()}`;
}

export function formatPrice(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "-";
  const formatted = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 })
    .format(num)
    .replace(/\u00A0/g, " ");
  return `${formatted} so'm`;
}
