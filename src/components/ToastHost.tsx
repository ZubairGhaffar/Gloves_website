import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useUiStore } from '../store/uiStore';

export function ToastHost() {
  const { toasts, removeToast } = useUiStore();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;
          const borderColor =
            toast.type === 'error'
              ? 'border-red-500/40 bg-[#101820]'
              : toast.type === 'info'
                ? 'border-[#174D82] bg-[#101820]'
                : 'border-[#F5B820]/60 bg-[#101820]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3 text-sm text-white border shadow-xl rounded-sm ${borderColor}`}
            >
              <Icon
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  toast.type === 'error' ? 'text-red-400' : 'text-[#F5B820]'
                }`}
                aria-hidden="true"
              />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-white/50 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
