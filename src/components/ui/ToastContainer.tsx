import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useBusiness();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 no-print">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-[#27845B]" />
          ) : t.type === 'error' ? (
            <AlertCircle className="h-5 w-5 text-[#C94C4C]" />
          ) : t.type === 'warning' ? (
            <AlertTriangle className="h-5 w-5 text-[#C58A32]" />
          ) : (
            <Info className="h-5 w-5 text-[#C6A46A]" />
          );

        return (
          <div
            key={t.id}
            role="status"
            className="animate-toast-in flex items-start gap-3 rounded-xl border border-[#E7DED1] bg-white p-3.5 shadow-lg"
          >
            <div className="mt-0.5 shrink-0">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#302820]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-[#8A7B6B]">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded p-1 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
