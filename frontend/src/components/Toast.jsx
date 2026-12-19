import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

const ToastContext = createContext(null);
let nextId = 1;
const TOAST_LIFE_MS = 3500;
const TOAST_EXIT_MS = 220;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const dismiss = useCallback(
    (id) => {
      let scheduled = false;
      setToasts((list) =>
        list.map((t) => {
          if (t.id !== id || t.leaving) return t;
          scheduled = true;
          return { ...t, leaving: true };
        })
      );
      if (scheduled) {
        setTimeout(() => remove(id), TOAST_EXIT_MS);
      }
    },
    [remove]
  );

  const show = useCallback(
    (message, type = "success") => {
      const id = nextId++;
      setToasts((list) => [...list, { id, message, type, leaving: false }]);
      setTimeout(() => dismiss(id), TOAST_LIFE_MS);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:top-6">
        {toasts.map((t) => {
          const isError = t.type === "error";
          return (
            <div
              key={t.id}
              role={isError ? "alert" : "status"}
              className={`${
                t.leaving ? "animate-toast-out" : "animate-toast-in"
              } pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border bg-white/95 p-4 pr-10 shadow-xl shadow-slate-900/10 backdrop-blur ${
                isError ? "border-rose-200" : "border-emerald-200"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  isError ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                }`}
              >
                {isError ? (
                  <XCircle className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-semibold text-slate-800">
                  {isError ? "Xatolik" : "Muvaffaqiyatli"}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{t.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                disabled={t.leaving}
                className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:pointer-events-none"
                aria-label="Yopish"
              >
                <X className="h-4 w-4" />
              </button>
              <span
                className={`animate-toast-progress absolute bottom-0 left-0 h-0.5 ${
                  isError ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
