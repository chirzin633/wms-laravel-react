import { forwardRef } from "react";
import clsx from "clsx";

export default function Textarea(props) {
  const {
    label,
    error,
    hint,
    rows = 3,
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
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={clsx(
          "w-full rounded-xl bg-surface-subtle border text-[13px] text-text-primary placeholder-text-muted px-3.5 py-2.5",
          "focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand/10 transition-all resize-y",
          error
            ? "border-negative focus:border-negative"
            : "border-border-subtle focus:border-brand",
          className,
        )}
        {...rest}
      />
      {error && (
        <p className="text-[11.5px] text-negative mt-1 font-medium">{error}</p>
      )}
      {!error && hint && (
        <p className="text-[11.5px] text-text-muted mt-1">{hint}</p>
      )}
    </div>
  );
}
