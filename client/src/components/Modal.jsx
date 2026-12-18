import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  footer
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/85 backdrop-blur-sm">
      <div
        className={`w-full ${sizeClasses[size]} glass rounded-2xl overflow-hidden shadow-2xl border border-amber-400/30 flex flex-col max-h-[90vh] animate-page-enter`}
      >
        <div className="flex items-center justify-between border-b border-amber-400/15 p-5 bg-emerald-950/50">
          <h3 className="text-lg font-display font-bold text-amber-100">{title}</h3>
          <button
            onClick={onClose}
            className="text-emerald-200/70 hover:text-amber-200 hover:bg-emerald-900/80 p-1.5 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="border-t border-amber-400/15 px-6 py-4 bg-emerald-950/50 flex justify-end space-x-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
