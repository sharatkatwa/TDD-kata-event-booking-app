import { forwardRef, useId } from "react";

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon = null,
    rightIcon = null,
    id,
    className = "",
    containerClassName = "",
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="text-label-lg text-on-surface">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-outline">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`w-full h-10 rounded-lg bg-surface text-body-md text-on-surface placeholder:text-outline border transition-colors duration-150 ease-out focus:outline-none focus:ring-4 disabled:bg-surface-container-low disabled:text-outline disabled:cursor-not-allowed ${
            leftIcon ? "pl-10" : "pl-3.5"
          } ${rightIcon ? "pr-10" : "pr-3.5"} ${
            error
              ? "border-error focus:border-error focus:ring-error/15"
              : "border-outline-variant focus:border-primary-container focus:ring-primary-container/15"
          } ${className}`.trim()}
          {...props}
        />

        {rightIcon && (
          <span className="absolute right-3 text-outline">{rightIcon}</span>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-body-sm text-error font-medium">
          {error}
        </p>
      ) : (
        helperText && (
          <p className="text-body-sm text-on-surface-variant">{helperText}</p>
        )
      )}
    </div>
  );
});

export default Input;
