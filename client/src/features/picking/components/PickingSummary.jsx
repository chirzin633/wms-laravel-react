export default function PickingSummary(props) {
  const { items = [], status } = props;

  const total = items.length;
  const done = items.filter(
    (i) => (i.quantity_picked ?? 0) >= (i.quantity_ordered ?? 0),
  ).length;
  const partial = items.filter((i) => {
    const p = i.quantity_picked ?? 0;
    const o = i.quantity_ordered ?? 0;
    return p > 0 && p < o;
  }).length;

  const pending = total - done - partial;

  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);

  const statusLabel =
    {
      pending: "Belum Dimulai",
      in_progress: "Sedang Berjalan",
      done: "Selesai",
    }[status] ?? status;

  const statusCls =
    {
      pending: "bg-surface-subtle text-text-secondary",
      in_progress: "bg-brand/10 text-brand",
      done: "bg-positive/15 text-positive",
    }[status] ?? "bg-surface-subtle text-text-secondary";

  return (
    <div className="rounded-2xl bg-surface border border-border-subtle p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[11px] text-text-muted uppercase tracking-wider">
            Status Picking
          </p>
          <p className="text-[15px] font-semibold text-text-primary mt-0.5">
            {statusLabel}
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold ${statusCls}`}
        >
          {percent}% selesai
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden mb-3">
        <div
          className="h-full bg-brand transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[18px] font-bold text-text-primary tabular-nums">
            {done}
          </p>
          <p className="text-[11px] text-text-muted">Selesai</p>
        </div>
        <div>
          <p className="text-[18px] font-bold text-brand tabular-nums">
            {partial}
          </p>
          <p className="text-[11px] text-text-muted">Sebagian</p>
        </div>
        <div>
          <p className="text-[18px] font-bold text-text-muted tabular-nums">
            {pending}
          </p>
          <p className="text-[11px] text-text-muted">Belum</p>
        </div>
      </div>
    </div>
  );
}
