import { Link, useNavigate, useParams } from "react-router";
import { useShipment } from "../hooks";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "../../../components/ui/index";
import { getErrorMessage } from "../../../lib/api";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatDate, formatDateOnly } from "../../../lib/format";

export default function ShipmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data: shipment,
    isLoading,
    isError,
    error,
    refetch,
  } = useShipment(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-48 rounded-[20px] bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  if (isError || !shipment) {
    return (
      <EmptyState
        variant="error"
        title="Shipment tidak ditemukan"
        description={
          error ? getErrorMessage(error) : "Data shipment tidak tersedia."
        }
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate("/shipments")}>
              Kembali ke Daftar
            </Button>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const so = shipment.sales_order;

  return (
    <div>
      <Link
        to="/shipments"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Shipment
      </Link>

      <PageHeader
        title={shipment.code ?? `Shipment #${shipment.id}`}
        description={`Dikirim ${formatDateOnly(shipment.shipped_at)}`}
        actions={
          so?.id ? (
            <Link to={`/sales-orders/${so.id}`}>
              <Button
                variant="secondary"
                rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                Lihat Sales Order
              </Button>
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            Informasi Shipment
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem label="Kurir" value={shipment.courier ?? "-"} />
            <InfoItem
              label="No. Resi"
              value={
                <span className="font-mono">{shipment.tracking_no ?? "-"}</span>
              }
            />
            <InfoItem
              label="Tanggal Kirim"
              value={formatDateOnly(shipment.shipped_at)}
            />
            <InfoItem
              label="Sales Order"
              value={
                so?.code ? (
                  <Link
                    to={`/sales-orders/${so.id}`}
                    className="text-brand hover:underline"
                  >
                    {so.code}
                  </Link>
                ) : (
                  "-"
                )
              }
            />
            {so?.customer?.name && (
              <InfoItem label="Customer" value={so.customer.name} />
            )}
          </dl>
        </Card>

        <Card className="bg-brand! text-white border-brand!">
          <p className="text-[11px] font-medium text-white/60 uppercase tracking-wider">
            Status Sales Order
          </p>
          <p className="text-[20px] font-bold text-accent mt-1 capitalize">
            {so?.status ?? "-"}
          </p>
          <p className="text-[11.5px] text-white/60 mt-2">
            Shipment selesai. Stok telah berkurang sesuai quantity picked.
          </p>
        </Card>
      </div>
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
