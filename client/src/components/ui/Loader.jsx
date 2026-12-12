import { Ticket } from "lucide-react";

const RING_SIZES = {
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-[2.5px]",
  lg: "h-10 w-10 border-[3px]",
};

export default function Loader({
  size = "md",
  variant = "inline",
  label = "",
  className = "",
}) {
  const ringClass = RING_SIZES[size] ?? RING_SIZES.md;

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      aria-label={label || "Loading"}
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`.trim()}
    >
      <div className="relative flex items-center justify-center">
        <span
          className={`rounded-full border-surface-variant border-t-primary-container animate-spin ${ringClass}`}
          aria-hidden="true"
        />
        {variant === "fullscreen" && (
          <span className="absolute flex h-5 w-5 items-center justify-center rounded-md bg-primary-container text-on-primary">
            <Ticket className="h-3 w-3" aria-hidden="true" />
          </span>
        )}
      </div>

      {label && (
        <span className="text-body-md font-medium text-on-surface-variant">
          {label}
        </span>
      )}
    </div>
  );

  if (variant === "fullscreen") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-[1px]">
        {spinner}
      </div>
    );
  }

  if (variant === "centered") {
    return (
      <div className="flex min-h-[240px] w-full items-center justify-center p-6">
        {spinner}
      </div>
    );
  }

  return spinner;
}
