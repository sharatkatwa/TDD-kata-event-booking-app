export default function EmptyState({
  icon,
  title,
  description,
  action = null,
}) {
  return (
    <div className="bg-surface rounded-xl border border-outline-variant/80 p-12 text-center shadow-xs">
      {icon && (
        <div className="w-12 h-12 rounded-full bg-surface-container-low text-primary-container flex items-center justify-center mx-auto mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-headline-sm text-on-surface">{title}</h3>
      {description && (
        <p className="text-body-md text-on-surface-variant mt-1.5 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
