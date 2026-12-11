import { clsx } from "clsx";

export default function KpiCard(props) {
  const { label, value, icon: Icon, trend, tone = "default" } = props;

  const toneCls = {
    default: "bg-surface-subtle",
    positive: "bg-positive/5 border-positive/20",
    negative: "bg-negative/5 border-negative/20",
    brand: "bg-brand/5 border-brand/20",
  }[tone];

  return (
    <div
      className={clsx(
        "rounded-[14px] p-4 border border-border-subtle",
        toneCls,
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-full bg-surface border border-border-subtle flex items-center justify-center text-brand">
          {Icon && <Icon className="w-4 h-4" strokeWidth={1.5} />}
        </div>

        {trend && (
          <span
            className={clsx(
              "text-[11px] font-semibold",
              trend.direction === "up" ? "text-positive" : "text-negative",
            )}
          >
            {trend.direction === "up" ? "↗" : "↘"} {Math.abs(trend.value)}%
          </span>
        )}
      </div>

      <p className="text-[20px] font-bold text-text-primary tabular-nums leading-tight">
        {value}
      </p>
      <p className="text-[11.5px] text-text-secondary mt-0.5">{label}</p>
    </div>
  );
}
