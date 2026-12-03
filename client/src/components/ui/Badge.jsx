import clsx from "clsx";

const STATUS_MAP = {
  // PO
  draft: {
    label: "Draft",
    cls: "bg-surface-subtle text-text-secondary border-border-subtle",
  },
  approved: {
    label: "Approved",
    cls: "bg-brand/10 text-brand border-brand/20",
  },
  partial_received: {
    label: "Diterima Sebagian",
    cls: "bg-accent/30 text-brand border-accent/40",
  },
  fully_received: {
    label: "Diterima Lengkap",
    cls: "bg-positive/15 text-positive border-positive/30",
  },
  cancelled: {
    label: "Dibatalkan",
    cls: "bg-negative/10 text-negative border-negative/30",
  },

  // SO
  confirmed: {
    label: "Confirmed",
    cls: "bg-brand/10 text-brand border-brand/20",
  },
  picking: {
    label: "Picking",
    cls: "bg-accent/30 text-brand border-accent/40",
  },
  shipped: {
    label: "Shipped",
    cls: "bg-positive/15 text-positive border-positive/30",
  },
  // Picking List
  pending: {
    label: "Pending",
    cls: "bg-surface-subtle text-text-secondary border-border-subtle",
  },
  in_progress: {
    label: "Diproses",
    cls: "bg-accent/30 text-brand border-accent/40",
  },
  done: {
    label: "Selesai",
    cls: "bg-positive/15 text-positive border-positive/30",
  },
  completed: {
    label: "Selesai",
    cls: "bg-positive/15 text-positive border-positive/30",
  },

  // Stock movement
  in: {
    label: "Masuk",
    cls: "bg-positive/15 text-positive border-positive/30",
  },
  out: {
    label: "Keluar",
    cls: "bg-negative/10 text-negative border-negative/30",
  },
  adjustment: {
    label: "Penyesuaian",
    cls: "bg-accent/30 text-brand border-accent/40",
  },
  transfer: {
    label: "Transfer",
    cls: "bg-brand/10 text-brand border-brand/20",
  },

  // Fallback
  active: {
    label: "Aktif",
    cls: "bg-positive/15 text-positive border-positive/30",
  },
  inactive: {
    label: "Nonaktif",
    cls: "bg-surface-subtle text-text-muted border-border-subtle",
  },
};

export default function Badge(props) {
  const { status, label, className = "" } = props;
  const config = STATUS_MAP[status] ?? {
    label: status ?? "-",
    cls: "bg-surface-subtle text-text-secondary border-border-subtle",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize",
        config.cls,
        className,
      )}
    >
      {label ?? config.label}
    </span>
  );
}
