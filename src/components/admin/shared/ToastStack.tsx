import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { cn } from "@/lib/utils";

export function ToastStack() {
  const { toasts, dismissToast } = useAdminData();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className={cn(
              "pointer-events-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-xl border text-xs font-semibold",
              toast.type === "error"
                ? "bg-[#FF7058] text-white border-[#FF7058]"
                : toast.type === "info"
                ? "bg-[#FCF9F4] text-[#073F32] border-[#073F32]/15"
                : "bg-[#073F32] text-white border-[#073F32]"
            )}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : toast.type === "info" ? (
                <Info className="h-4 w-4 shrink-0 text-[#FF7058]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E8B75B]" />
              )}
              <span>{toast.title}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-75 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
