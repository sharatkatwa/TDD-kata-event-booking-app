import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-primary-container text-on-primary hover:bg-primary focus-visible:ring-primary-container/40 shadow-xs",
  secondary:
    "bg-secondary-container text-on-secondary-container hover:bg-surface-variant focus-visible:ring-secondary/30",
  outline:
    "bg-surface text-on-surface border border-outline-variant hover:bg-surface-container-low hover:border-outline focus-visible:ring-primary-container/30",
  ghost:
    "bg-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:ring-primary-container/30",
  danger:
    "bg-error text-on-error hover:bg-on-error-container focus-visible:ring-error/30 shadow-xs",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-label-md gap-1.5 rounded-lg",
  md: "h-10 px-4 text-label-lg gap-2 rounded-lg",
  lg: "h-11 px-5 text-label-lg gap-2 rounded-lg",
  icon: "h-9 w-9 p-0 rounded-lg",
};

export default function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = "",
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-semibold transition-colors duration-150 ease-out focus:outline-none focus-visible:ring-4 disabled:opacity-50 disabled:cursor-not-allowed ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
