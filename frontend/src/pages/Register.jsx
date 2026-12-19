import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { useToast } from "../components/Toast.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorAlert, Spinner, btnPrimary, inputClass, labelClass } from "../components/ui.jsx";

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: "", bar: "", text: "" };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[0-9]/.test(password) && /[A-Za-z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const level = Math.min(3, Math.max(1, score));
  if (level === 1) return { level, label: "Kuchsiz", bar: "bg-rose-500", text: "text-rose-600" };
  if (level === 2) return { level, label: "O'rtacha", bar: "bg-amber-500", text: "text-amber-600" };
  return { level, label: "Kuchli", bar: "bg-emerald-500", text: "text-emerald-600" };
}

export default function Register() {
  const { token } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const strength = getPasswordStrength(form.password);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/api/users/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.show("Ro'yxatdan o'tdingiz. Endi tizimga kiring.");
      navigate("/login", { replace: true });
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
          Yangi hisob
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[2.1rem]">
          Ro'yxatdan o'tish
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Yangi kutubxonachi hisobini bir daqiqada yarating.
        </p>
      </div>

      <div
        className="animate-fade-up mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/[0.04] sm:p-8"
        style={{ animationDelay: "90ms" }}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <ErrorAlert message={error} />

          <div>
            <label className={labelClass} htmlFor="register-name">
              Ism-familiya
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={3}
                value={form.name}
                onChange={handleChange}
                className={`${inputClass} pl-10`}
                placeholder="Ali Valiyev"
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="register-email">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                className={`${inputClass} pl-10`}
                placeholder="ali@example.com"
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="register-password">
              Parol
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className={`${inputClass} pl-10 pr-11`}
                placeholder="Kamida 6 ta belgi"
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
            {form.password ? (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        i <= strength.level ? strength.bar : "bg-slate-100"
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-[11px] font-semibold ${strength.text}`}>
                  {strength.label}
                </span>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                Kamida 6 ta belgidan iborat bo'lsin.
              </p>
            )}
          </div>

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-3`}>
            {loading ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                Yaratilmoqda...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Ro'yxatdan o'tish
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-100" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            yoki
          </span>
          <span className="h-px flex-1 bg-slate-100" />
        </div>

        <p className="text-center text-sm text-slate-500">
          Hisobingiz bormi?{" "}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
          >
            Kirish
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Kutubxona boshqaruv tizimi
      </p>
    </AuthLayout>
  );
}
