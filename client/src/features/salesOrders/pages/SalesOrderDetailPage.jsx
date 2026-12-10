import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../../../hooks/useAuth";
import { useConfirmSalesOrder, useSalesOrder } from "../hooks";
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
import { ArrowLeft, CheckCircle2, PackageCheck, ScanLine } from "lucide-react";
import { formatDate } from "../../../lib/format";

export default function SalesOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canOperate } = useAuth();

  const { data: so, isLoading, isError, error, refetch } = useSalesOrder(id);
  const confirmMutation = useConfirmSalesOrder();

  async function handleConfirm() {
    const confirmed = await confirmAction({
      title: `Confirm SO ${so.code ?? `#${so.id}`}?`,
      text: "Picking List akan dibuat otomatis. Pastikan stok tersedia — jika tidak, backend akan menolak.",
      confirmButtonText: "Ya, Confirm",
    });
    if (!confirmed) return;

    try {
      await confirmMutation.mutateAsync(id);
      await showSuccess(
        "Sales Order berhasil di-confirm. Picking List telah dibuat.",
      );
    } catch (err) {
      await showError(getErrorMessage(err));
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

  if (isError || !so) {
    return (
      <EmptyState
        variant="error"
        title="Sales Order tidak ditemukan"
        description={error ? getErrorMessage(error) : "Data SO tidak tersedia."}
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => navigate("/sales-orders")}
            >
              Kembali ke Daftar
            </Button>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const items = so.items ?? [];
  const pickingList = so.picking_list ?? null;
  const shipment = so.shipment ?? null;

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
      key: "quantity_picked",
      header: "Di-pick",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.quantity_picked ?? 0}
        </span>
      ),
    },

    {
      key: "quantity_shipped",
      header: "Dikirim",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.quantity_shipped ?? 0}
        </span>
      ),
    },

    {
      key: "remaining_to_pick",
      header: "Sisa Pick",
      className: "text-right",
      render: (row) => {
        const remaining =
          row.remaining_to_pick ??
          (row.quantity_ordered ?? 0) - (row.quantity_picked ?? 0);
        return (
          <span
            className={`text-[13px] tabular-nums font-semibold ${
              remaining > 0 ? "text-brand" : "text-positive"
            }`}
          >
            {remaining}
          </span>
        );
      },
    },
  ];

  const canConfirm = so.status === "draft" && canOperate;
  const canPick =
    (so.status === "confirmed" || so.status === "picking") && canOperate;
  const pickingDone = pickingList?.status === "done";
  const canShip =
    so.status === "picking" && pickingDone && !shipment && canOperate;

  const actions = (
    <div className="flex items-center gap-2">
      {canConfirm && (
        <Button
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          onClick={handleConfirm}
          isLoading={confirmMutation.isPending}
        >
          Confirm SO
        </Button>
      )}
      {canPick && pickingList && (
        <Link to={`/sales-orders/${so.id}/picking`}>
          <Button leftIcon={<ScanLine className="w-4 h-4" />}>
            Ke Halaman Picking
          </Button>
        </Link>
      )}
      {canShip && (
        <Link to={`/shipments?so_id=${so.id}`}>
          <Button leftIcon={<PackageCheck className="w-4 h-4" />}>
            Buat Shipment
          </Button>
        </Link>
      )}
    </div>
  );

  return (
    <div>
      <Link
        to="/sales-orders"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Sales Order
      </Link>

      <PageHeader
        title={so.code ?? `SO #${so.id}`}
        description={`Dibuat ${formatDate(so.ordered_at)}`}
        actions={actions}
      />

      {/* Info SO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            Informasi Sales Order
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem label="Customer" value={so.customer?.name ?? "-"} />
            <InfoItem label="Status" value={<Badge status={so.status} />} />
            <InfoItem
              label="Tanggal Pesanan"
              value={formatDate(so.ordered_at)}
            />
            {so.notes && (
              <div className="sm:col-span-2">
                <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
                  Catatan
                </dt>
                <dd className="text-[13.5px] text-text-primary mt-1 leading-relaxed">
                  {so.notes}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        {/* Picking list & shipment status */}
        <div className="space-y-4">
          <Card className="bg-surface-subtle">
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
              Picking List
            </p>
            {pickingList ? (
              <div className="mt-2">
                <Badge status={pickingList.status} />
                <p className="text-[11.5px] text-text-muted mt-2">
                  ID: #{pickingList.id}
                </p>
              </div>
            ) : (
              <p className="text-[12.5px] text-text-muted mt-2">
                Belum dibuat — confirm SO dulu.
              </p>
            )}
          </Card>

          <Card className="bg-surface-subtle">
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
              Shipment
            </p>
            {shipment ? (
              <div className="mt-2">
                <p className="text-[13px] font-semibold text-text-primary">
                  {shipment.tracking_no ?? `#${shipment.id}`}
                </p>
                <p className="text-[11.5px] text-text-muted mt-0.5">
                  {shipment.courier ?? "-"}
                </p>
              </div>
            ) : (
              <p className="text-[12.5px] text-text-muted mt-2">
                Belum ada shipment.
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Items */}
      <Card>
        <h3 className="text-[16px] font-semibold text-text-primary mb-4">
          Item Sales Order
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
