import { AlertTriangle, Trash2 } from "lucide-react";
import Modal from "./Modal.jsx";
import { Spinner, btnSecondary } from "./ui.jsx";

export default function ConfirmDialog({
  open,
  title = "Ishonchingiz komilmi?",
  message,
  confirmText = "O'chirish",
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      title={title}
      icon={AlertTriangle}
      iconTone="danger"
      onClose={loading ? () => {} : onClose}
      maxWidth="max-w-md"
    >
      <p className="text-sm leading-relaxed text-slate-600">{message}</p>
      <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className={btnSecondary}
        >
          Bekor qilish
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition-all duration-200 hover:from-rose-700 hover:to-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Spinner className="h-4 w-4 text-white" />
              O'chirilmoqda...
            </>
          ) : (
            <>
              <Trash2 className="h-4 w-4" />
              {confirmText}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
