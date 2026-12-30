import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#302820]/45 p-3 sm:p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col rounded-xl border border-[#E7DED1] bg-white shadow-xl ${SIZE_CLASSES[size]}`}
      >
        <div className="flex items-start justify-between border-b border-[#E7DED1] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0 pr-2">
            <h2 id="modal-title" className="text-base sm:text-lg font-semibold text-[#302820] truncate">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#8A7B6B]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E7DED1] bg-[#FAF7F0] px-4 py-3 sm:px-6 sm:py-3.5 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#302820]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-[#E7DED1] bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E7DED1] px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-[#302820]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#8A7B6B]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-[#E7DED1] bg-[#FAF7F0] px-4 py-3.5 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
              tone === 'danger'
                ? 'bg-[#C94C4C] hover:bg-[#B23B3B]'
                : 'bg-[#C6A46A] hover:bg-[#A98245]'
            } disabled:opacity-60`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            tone === 'danger' ? 'bg-[#C94C4C]/10 text-[#C94C4C]' : 'bg-[#C6A46A]/15 text-[#A98245]'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-[#8A7B6B]">{message}</p>
      </div>
    </Modal>
  );
};
