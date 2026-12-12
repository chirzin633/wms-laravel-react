import clsx from "clsx";
import { ArrowDownRight, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { formatDate } from "../../../lib/format";

const TYPE_CONFIG = {
  in: {
    icon: ArrowUpRight,
    label: "Masuk",
    cls: "text-positive bg-positive/10",
  },
  out: {
    icon: ArrowDownRight,
    label: "Keluar",
    cls: "text-negative bg-negative/10",
  },
  adjustment: {
    icon: SlidersHorizontal,
    label: "Penyesuaian",
    cls: "text-brand bg-brand/10",
  },
  transfer: {
    icon: ArrowUpRight,
    label: "Transfer",
    cls: "text-text-secondary bg-surface-subtle",
  },
};

export default function RecentActivityList(props) {
  const { items = [] } = props;

  if (items.length === 0) {
    return (
      <p className="text-[12.5px] text-text-muted italic text-center py-6">
        Belum ada aktivitas.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {items.map((activity) => {
        const config = TYPE_CONFIG[activity.type] ?? TYPE_CONFIG.in;
        const Icon = config.icon;
        const productName =
          activity.product?.name ??
          (typeof activity.product === "string" ? activity.product : null) ??
          activity.description ??
          "Aktivitas";

        return (
          <li
            key={activity.id}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-subtle transition-colors"
          >
            <div
              className={clsx(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                config.cls,
              )}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold text-text-primary truncate">
                {productName}
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">
                {config.label} · {formatDate(activity.created_at)}
              </p>
            </div>
            {activity.quantity != null && (
              <span
                className={clsx(
                  "text-[12px] font-bold tabular-nums shrink-0",
                  activity.type === "in"
                    ? "text-positive"
                    : activity.type === "out"
                      ? "text-negative"
                      : "text-text-primary",
                )}
              >
                {activity.quantity > 0
                  ? `+${activity.quantity}`
                  : activity.quantity}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
