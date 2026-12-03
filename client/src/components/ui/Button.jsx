import clsx from "clsx";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand/90",
  secondary:
    "bg-surface text-brand border border-border-subtle hover:bg-surface-subtle",
  danger: "bg-negative text-white hover:bg-negative/90",
  ghost:
    "bg-transparent text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
};

const SIZES = {
  sm: "h-8 px-3 text-[12px]",
  md: "h-10 px-4 text-[13px]",
  lg: "h-11 px-6 text-[14px]",
};

export default function Button(props) {
  const {
    variant = "primary",
    size = "md",
    type = "button",
    isLoading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    className = "",
    children,
    ...rest
  } = props;

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {isLoading ? (
        <>
          <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}
