import clsx from "clsx";
import { Inbox } from "lucide-react";

const VARIANTS = {
  default: { icon: Inbox, iconCls: "text-text-muted bg-surface-subtle" },
  error: { icon: Inbox, iconCls: "text-negative bg-negative/10" },
};

export default function EmptyState(props) {
  const {
    title = "Belum ada data.",
    description,
    action,
    icon: IconOverride,
    variant = "default",
    className = "",
  } = props;

  const config = VARIANTS[variant] ?? VARIANTS.default;
  const Icon = IconOverride ?? config.icon;

  return (
    <div
      className={clsx(
        "flex flex-col items-center justify-center py-12 px-4 text-center",
        className,
      )}
    >
      <div
        className={clsx(
          "w-14 h-14 rounded-2xl flex items-center justify-center mb-4",
          config.iconCls,
        )}
      >
        <Icon className="w-6 h-6" strokeWidth={1.5} />
      </div>
      <h3 className="text-[15px] font-semibold text-text-primary">{title}</h3>
      {description && (
        <p className="text-[12.5px] text-text-secondary mt-1 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
