import { useEffect, useRef, useState } from "react";

/**
 * Overlay/popup elementlar uchun "presence" boshqaruvi:
 * - `open` true bo'lganda element darhol mount bo'ladi (kirish animatsiyasi uchun);
 * - `open` false bo'lganda yana `duration` ms davomida ekranda qoladi
 *   (`closing: true` — chiqish animatsiyasi uchun) va so'ng unmount qiladi.
 */
export function usePresence(open, duration = 180) {
  const [mounted, setMounted] = useState(Boolean(open));
  const [closing, setClosing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (open) {
      setMounted(true);
      setClosing(false);
      return undefined;
    }

    if (!mounted) return undefined;

    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduced ? 0 : duration;

    setClosing(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setMounted(false);
      setClosing(false);
    }, ms);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [open, duration, mounted]);

  return { mounted, closing };
}
