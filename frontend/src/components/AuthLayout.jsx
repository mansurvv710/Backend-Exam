import { Link } from "react-router-dom";
import { BookOpen, Library, PenLine, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Kitoblar katalogi",
    text: "Kitoblarni qo'shing, tahrirlang va kuzatib boring.",
  },
  {
    icon: PenLine,
    title: "Mualliflar bazasi",
    text: "Har bir muallif va uning asarlari bir joyda.",
  },
  {
    icon: ShieldCheck,
    title: "Xavfsiz boshqaruv",
    text: "JWT autentifikatsiya va rollar asosida himoya.",
  },
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f4f5fb] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Chap dekorativ panel */}
      <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="bg-dots-light pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-blue-600/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-violet-600/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />

        <Link to="/login" className="relative flex w-fit items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-violet-500 shadow-lg shadow-blue-500/30">
            <Library className="h-6 w-6 text-white" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold tracking-tight text-white">
              Kutubxona
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Boshqaruv paneli
            </p>
          </div>
        </Link>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-blue-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Zamonaviy kutubxona boshqaruv tizimi
          </span>
          <h2 className="mt-6 font-display text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-[2.9rem]">
            Kutubxonangizni{" "}
            <span className="bg-linear-to-r from-sky-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
              oson va chiroyli
            </span>{" "}
            boshqaring
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Kitoblar, mualliflar va foydalanuvchilarni yagona joydan boshqaring — tez,
            qulay va ishonchli.
          </p>

          <ul className="mt-9 space-y-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-blue-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-slate-400">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Tizim faol
          </span>
          <span className="text-slate-600">•</span>
          <span>© {new Date().getFullYear()} Kutubxona</span>
        </div>
      </aside>

      {/* O'ng forma paneli */}
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl lg:hidden" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-200/50 blur-3xl lg:hidden" />

        <div className="relative w-full max-w-[430px]">
          <div className="mb-8 flex flex-col items-center lg:hidden">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-violet-600 text-white shadow-xl shadow-blue-600/30">
              <Library className="h-7 w-7" />
            </div>
            <p className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
              Kutubxona
            </p>
            <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Boshqaruv paneli
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
