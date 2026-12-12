const BADGE_VARIANTS = {
  primary: "bg-secondary-container text-on-secondary-container",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-container-high text-on-surface-variant",
};

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}) {
  const variantClass = BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.neutral;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md ${variantClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
