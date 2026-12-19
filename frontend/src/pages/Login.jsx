import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { useAuth } from "../lib/auth.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorAlert, Spinner, btnPrimary, inputClass, labelClass } from "../components/ui.jsx";

const demoAccount = { email: "mansurov@kutubxona.uz", password: "Kutubxona_2026!Admin9x" };

export default function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function fillDemo() {
    setForm({ ...demoAccount });
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          Xush kelibsiz!
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[2.1rem]">
          Tizimga kirish
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Boshqaruv panelidan foydalanish uchun hisobingizga kiring.
        </p>
      </div>

      <div
        className="animate-fade-up mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/[0.04] sm:p-8"
        style={{ animationDelay: "90ms" }}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <ErrorAlert message={error} />

          <div>
            <label className={labelClass} htmlFor="login-email">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                className={`${inputClass} pl-10`}
                placeholder="mansurov@kutubxona.uz"
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="login-password">
              Parol
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className={`${inputClass} pl-10 pr-11`}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-3`}>
            {loading ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                Kirilmoqda...
              </>
            ) : (
              <>
                Kirish
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/60 p-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-700">Demo hisob bilan sinab ko'ring</p>
              <p className="mt-0.5 break-words text-[11px] leading-snug text-slate-500">
                {demoAccount.email} · {demoAccount.password}
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-600 shadow-sm ring-1 ring-indigo-100 transition hover:bg-indigo-600 hover:text-white hover:ring-indigo-600"
            >
              To'ldirish
            </button>
          </div>
        </div>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-100" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            yoki
          </span>
          <span className="h-px flex-1 bg-slate-100" />
        </div>

        <p className="text-center text-sm text-slate-500">
          Hisobingiz yo'qmi?{" "}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
          >
            Ro'yxatdan o'tish
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Kutubxona boshqaruv tizimi
      </p>
    </AuthLayout>
  );
}
