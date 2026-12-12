import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../../../hooks/useAuth";
import { useApprovePurchaseOrder, usePurchaseOrder } from "../hooks";
import { confirmAction, showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Table,
} from "../../../components/ui/index";
import {
  formatDate,
  formatDateOnly,
  formatRupiah,
} from "../../../lib/format";
import { ArrowLeft, CheckCircle2, PackageCheck } from "lucide-react";

export default function PurchaseOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canOperate, isAdmin } = useAuth();

  const { data: po, isLoading, isError, error, refetch } = usePurchaseOrder(id);
  const approveMutation = useApprovePurchaseOrder();

  async function handleApprove() {
    const confirmed = await confirmAction({
      title: `Approve PO ${po.code ?? `#${po.id}`}?`,
      text: "Setelah di-approve, PO tidak bisa diubah dan siap diterima lewat Goods Receipt.",
      confirmButtonText: "Ya, Approve",
    });

    if (!confirmed) {
      return;
    }

    try {
      await approveMutation.mutateAsync(id);
      await showSuccess("Purchase Order berhasil di-approve.");
    } catch (error) {
      await showError(getErrorMessage(error));
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-64 rounded-[20px] bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  if (isError || !po) {
    return (
      <EmptyState
        variant="error"
        title="Purchase Order tidak ditemukan"
        description={error ? getErrorMessage(error) : "Data PO tidak tersedia."}
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => navigate("/purchase-orders")}
            >
              Kembali ke Daftar
            </Button>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const items = po.items ?? [];

  // Kolom item PO

  const itemColumns = [
    {
      key: "product",
      header: "Produk",
      render: (row) => (
        <div>
          <p className="font-semibold text-text-primary">
            {row.product?.name ?? "-"}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            SKU: {row.product?.sku ?? "-"}
          </p>
        </div>
      ),
    },

    {
      key: "quantity_ordered",
      header: "Dipesan",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-primary">
          {row.quantity_ordered}
        </span>
      ),
    },

    {
      key: "quantity_received",
      header: "Diterima",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.quantity_received ?? 0}
        </span>
      ),
    },

    {
      key: "remaining",
      header: "Sisa",
      className: "text-right",
      render: (row) => {
        const remaining =
          row.remaining ?? row.quantity_ordered - (row.quantity_received ?? 0);
        return (
          <span
            className={`text-[13px] tabular-nums font-semibold ${
              remaining > 0
                ? "text-accent-foreground text-brand"
                : "text-positive"
            }`}
          >
            {remaining}
          </span>
        );
      },
    },

    {
      key: "unit_price",
      header: "Harga Satuan",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {formatRupiah(row.unit_price ?? 0)}
        </span>
      ),
    },

    {
      key: "subtotal",
      header: "Subtotal",
      className: "text-right",
      render: (row) => {
        const subtotal =
          row.subtotal ?? (row.quantity_ordered ?? 0) * (row.unit_price ?? 0);
        return (
          <span className="text-[13px] tabular-nums font-semibold text-text-primary">
            {formatRupiah(subtotal)}
          </span>
        );
      },
    },
  ];

  const canApprove = po.status === "draft" && isAdmin;
  const canReceive =
    (po.status === "approved" || po.status === "partial_received") &&
    canOperate;

  const actions = (
    <div className="flex items-center gap-2">
      {canApprove && (
        <Button
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          onClick={handleApprove}
          isLoading={approveMutation.isPending}
        >
          Approve PO
        </Button>
      )}
      {canReceive && (
        <Link to={`/goods-receipts?po_id=${po.id}`}>
          <Button leftIcon={<PackageCheck className="w-4 h-4" />}>
            Buat Goods Receipt
          </Button>
        </Link>
      )}
    </div>
  );

  return (
    <div>
      <Link
        to="/purchase-orders"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Purchase Order
      </Link>

      <PageHeader
        title={po.code ?? `PO #${po.id}`}
        description={`Dibuat ${formatDate(po.created_at)}`}
        actions={actions}
      />

      {/* Info PO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            Informasi Purchase Order
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem label="Supplier" value={po.supplier?.name ?? "-"} />
            <InfoItem label="Status" value={<Badge status={po.status} />} />
            <InfoItem
              label="Tanggal Pesanan"
              value={formatDate(po.ordered_at)}
            />
            <InfoItem
              label="Perkiraan Tiba"
              value={po.expected_at ? formatDateOnly(po.expected_at) : "-"}
            />
            {po.notes && (
              <div className="sm:col-span-2">
                <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
                  Catatan
                </dt>
                <dd className="text-[13.5px] text-text-primary mt-1 leading-relaxed">
                  {po.notes}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        <Card className="bg-brand! text-white border-brand!">
          <p className="text-[11px] font-medium text-white/60 uppercase tracking-wider">
            Total Nilai PO
          </p>
          <p className="text-[24px] font-bold text-accent tabular-nums mt-1">
            {formatRupiah(po.total_amount ?? 0)}
          </p>
          <p className="text-[11.5px] text-white/60 mt-1">
            {items.length} jenis produk
          </p>
        </Card>
      </div>

      {/* Items */}
      <Card>
        <h3 className="text-[16px] font-semibold text-text-primary mb-4">
          Item Purchase Order
        </h3>
        <Table columns={itemColumns} data={items} emptyTitle="Tidak ada item" />
      </Card>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
        {label}
      </dt>
      <dd className="text-[13.5px] text-text-primary mt-1">{value ?? "-"}</dd>
    </div>
  );
}
