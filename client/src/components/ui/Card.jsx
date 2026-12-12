const VARIANT_CLASSES = {
  elevated: "bg-surface border border-outline-variant/70 shadow-sm",
  action: "bg-surface border border-outline-variant shadow-sm",
  interactive:
    "bg-surface border border-outline-variant/80 shadow-sm transition duration-150 ease-out hover:shadow-md hover:border-primary-container/50",
  subtle: "bg-surface-container-low border border-outline-variant/60",
};

export function Card({
  children,
  variant = "elevated",
  className = "",
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.elevated;

  return (
    <div
      className={`rounded-xl overflow-hidden ${variantClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "", ...props }) {
  return (
    <div
      className={`px-6 py-4 border-b border-outline-variant/60 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({ children, className = "", ...props }) {
  return (
    <div className={`p-6 ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = "", ...props }) {
  return (
    <div
      className={`px-6 py-4 bg-surface-container-low/60 border-t border-outline-variant/60 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
