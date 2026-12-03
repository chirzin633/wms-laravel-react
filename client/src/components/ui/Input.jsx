import clsx from "clsx";

export default function Input(props) {
  const {
    label,
    error,
    hint,
    leftIcon = null,
    rightIcon = null,
    className = "",
    id,
    required,
    ref,
    ...rest
  } = props;
  const inputId = id ?? rest.name;
  return (
    <div>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12.5px] font-semibold text-text-primary mb-1.5"
        >
          {label}
          {required && <span className="text-negative ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            "w-full h-10 rounded-xl bg-surface-subtle border text-[13px] text-text-primary placeholder-text-muted",
            "focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand/10 transition-all",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            leftIcon ? "pl-10" : "pl-3.5",
            rightIcon ? "pr-10" : "pr-3.5",
            error
              ? "border-negative focus:border-negative"
              : "border-border-subtle focus:border-brand",
            className,
          )}
          {...rest}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <p className="text-[11.5px] text-negative mt-1 font-medium">{error}</p>
      )}
      {!error && hint && (
        <p className="text-[11.5px] text-text-muted mt-1">{hint}</p>
      )}
    </div>
  );
}
