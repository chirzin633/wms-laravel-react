import clsx from "clsx";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";

export default function PickingItemRow(props) {
  const { item, index } = props;

  const ordered = item.quantity_ordered ?? 0;
  const picked = item.quantity_picked ?? 0;
  const remaining = item.remaining ?? ordered - picked;

  const status =
    picked >= ordered ? "done" : picked > 0 ? "partial" : "pending";

  const statusConfig = {
    done: {
      icon: CheckCircle2,
      iconCls: "text-positive",
      bgCls: "bg-positive/5 border-positive/20",
      label: "Selesai",
      labelCls: "text-positive bg-positive/10",
    },

    partial: {
      icon: CircleDot,
      iconCls: "text-brand",
      bgCls: "bg-brand/5 border-brand/20",
      label: "Sebagian",
      labelCls: "text-brand bg-brand/10",
    },

    pending: {
      icon: Circle,
      iconCls: "text-text-muted",
      bgCls: "bg-surface border-border-subtle",
      label: "Belum",
      labelCls: "text-text-secondary bg-surface-subtle",
    },
  }[status];

  const Icon = statusConfig.icon;

  return (
    <div
      className={clsx(
        "rounded-xl border p-3.5 transition-colors",
        statusConfig.bgCls,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <Icon
            className={clsx("w-4 h-4 mt-0.5 shrink-0", statusConfig.iconCls)}
            strokeWidth={1.5}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-text-muted">
                #{index + 1}
              </span>
              <p className="text-[13px] font-semibold text-text-primary truncate">
                {item.product?.name ?? "-"}
              </p>
            </div>

            <div className="flex items-center gap-3 mt-1 text-[11.5px] text-text-secondary flex-wrap">
              <span>
                SKU:{" "}
                <code className="font-mono">{item.product?.sku ?? "-"}</code>
              </span>
              {item.location?.code && (
                <span>
                  Lokasi:{" "}
                  <code className="font-mono font-semibold text-text-primary">
                    {item.location.code}
                  </code>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span
            className={clsx(
              "inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold",
              statusConfig.labelCls,
            )}
          >
            {statusConfig.label}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-surface px-2.5 py-1.5 border border-border-subtle">
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Dipesan
          </p>
          <p className="text-[13px] font-semibold text-text-primary tabular-nums">
            {ordered}
          </p>
        </div>

        <div className="rounded-lg bg-surface px-2.5 py-1.5 border border-border-subtle">
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Di-pick
          </p>
          <p className="text-[13px] font-semibold text-brand tabular-nums">
            {picked}
          </p>
        </div>

        <div className="rounded-lg bg-surface px-2.5 py-1.5 border border-border-subtle">
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Sisa
          </p>
          <p
            className={clsx(
              "text-[13px] font-semibold tabular-nums",
              remaining > 0 ? "text-negative" : "text-positive",
            )}
          >
            {remaining}
          </p>
        </div>
      </div>
    </div>
  );
}
