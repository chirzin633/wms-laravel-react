import clsx from "clsx";
import { ChevronDown } from "lucide-react";

export default function Select(props) {
  const {
    label,
    error,
    hint,
    children,
    className = "",
    id,
    required,
    ref,
    ...rest
  } = props;
  const selectId = id ?? rest.name;
  return (
    <div>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[12.5px] font-semibold text-text-primary mb-1.5"
        >
          {label}
          {required && <span className="text-negative ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={clsx(
            "w-full h-10 pl-3.5 pr-10 rounded-xl bg-surface-subtle border text-[13px] text-text-primary appearance-none",
            "focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand/10 transition-all",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            error
              ? "border-negative focus:border-negative"
              : "border-border-subtle focus:border-brand",
            className,
          )}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown
          className="absolute right-3 top-1/2 -translate-y-1/2 w-3.75 h-3.75 text-text-muted pointer-events-none"
          strokeWidth={1.5}
        />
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
