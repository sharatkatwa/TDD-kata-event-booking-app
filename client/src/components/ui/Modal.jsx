import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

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
  icon = null,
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
  const isAlert = variant === "alert";
  const panelClass =
    VARIANT_CONTAINER_CLASSES[variant] ?? VARIANT_CONTAINER_CLASSES.standard;

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        isDrawer ? "items-stretch justify-end" : "items-center justify-center p-4"
      }`}
      role={isAlert ? "alertdialog" : "dialog"}
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-on-surface/40 transition-opacity duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 bg-surface border border-outline-variant shadow-xl flex flex-col max-h-[90vh] overflow-hidden ${
          isDrawer ? "max-h-screen" : ""
        } ${panelClass}`}
      >
        {isAlert ? (
          <header className="flex items-center justify-between gap-3 px-6 pt-6 pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                {icon ?? <AlertTriangle className="h-5 w-5" aria-hidden="true" />}
              </div>
              <h2 id="modal-title" className="text-headline-sm text-on-surface">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-150"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
        ) : (
          <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-outline-variant/60">
            <div>
              <h2 id="modal-title" className="text-headline-sm text-on-surface">
                {title}
              </h2>
              {description && (
                <p className="mt-0.5 text-body-sm text-on-surface-variant">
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
          </header>
        )}

        <div
          className={`overflow-y-auto flex-1 ${
            isAlert ? "px-6 pb-6 pt-1" : "p-6"
          }`}
        >
          {children}
        </div>

        {footer && (
          <footer className="px-6 py-4 bg-background border-t border-outline-variant/60 flex items-center justify-end gap-2">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
