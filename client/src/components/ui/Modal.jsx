import { useEffect } from "react";
import { X } from "lucide-react";

const VARIANT_CONTAINER_CLASSES = {
  standard: "w-full max-w-lg rounded-xl",
  alert: "w-full max-w-md rounded-xl",
  drawer:
    "w-full max-w-md h-full ml-auto rounded-l-xl sm:rounded-l-2xl rounded-r-none",
};

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer = null,
  variant = "standard",
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDrawer = variant === "drawer";
  const panelClass =
    VARIANT_CONTAINER_CLASSES[variant] ?? VARIANT_CONTAINER_CLASSES.standard;

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        isDrawer ? "items-stretch justify-end" : "items-center justify-center p-4"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-on-surface/40 transition-opacity duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 bg-surface border border-outline-variant shadow-xl flex flex-col max-h-[90vh] ${
          isDrawer ? "max-h-screen" : ""
        } ${panelClass}`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-outline-variant/60">
          <div>
            <h2 id="modal-title" className="text-headline-sm text-on-surface">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-body-md text-on-surface-variant">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-150"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 bg-surface-container-low/60 border-t border-outline-variant/60 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
