import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { usePresence } from "../lib/usePresence.js";

const iconTones = {
  brand: "from-blue-600 to-indigo-600 shadow-blue-600/25",
  danger: "from-rose-500 to-red-600 shadow-rose-500/25",
};

const EXIT_MS = 200;

export default function Modal({
  open,
  title,
  subtitle,
  icon: Icon,
  iconTone = "brand",
  onClose,
  children,
  maxWidth = "max-w-lg",
}) {
  const { mounted, closing } = usePresence(open, EXIT_MS);

  // Yopilayotganda (chiqish animatsiyasi davomida) kontent o'zgarmasligi uchun
  // oxirgi ochiq holatdagi ko'rinishni saqlab qolamiz.
  const snapshotRef = useRef(null);
  if (open) {
    snapshotRef.current = { title, subtitle, icon: Icon, iconTone, children };
  }
  const view = open
    ? { title, subtitle, icon: Icon, iconTone, children }
    : snapshotRef.current;

  useEffect(() => {
    if (!mounted) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted, onClose]);

  if (!mounted || !view) return null;

  const DisplayIcon = view.icon;

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 ${
        closing ? "pointer-events-none" : ""
      }`}
      onMouseDown={closing ? undefined : onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`${
          closing ? "animate-overlay-out" : "animate-overlay-in"
        } absolute inset-0 bg-slate-950/50 backdrop-blur-sm`}
      />
      <div
        className={`${
          closing ? "animate-scale-out" : "animate-scale-in"
        } relative flex max-h-[calc(100dvh-1.5rem)] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl shadow-slate-950/20`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            {DisplayIcon && (
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white shadow-lg ${
                  iconTones[view.iconTone] || iconTones.brand
                }`}
              >
                <DisplayIcon className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
                {view.title}
              </h2>
              {view.subtitle && (
                <p className="mt-0.5 text-sm text-slate-500">{view.subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Yopish"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {view.children}
        </div>
      </div>
    </div>
  );
}
