import clsx from "clsx";
import Card from "./Card";
import EmptyState from "./EmptyState";

export default function ChartCard(props) {
  const {
    title,
    subtitle,
    actions,
    isLoading = false,
    isEmpty = false,
    emptyText = "Belum ada data untuk ditampilkan.",
    className = "",
    children,
  } = props;

  return (
    <Card className={clsx("flex flex-col", className)}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[16px] font-semibold text-text-primary">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[12px] text-text-secondary mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      <div className="flex-1">
        {isLoading ? (
          <div className="h-70 rounded-2xl bg-surface-subtle animate-pulse" />
        ) : isEmpty ? (
          <EmptyState title={emptyText} className="py-8" />
        ) : (
          children
        )}
      </div>
    </Card>
  );
}
