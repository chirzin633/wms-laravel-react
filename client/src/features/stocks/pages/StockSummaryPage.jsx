import { Link, useParams } from "react-router";
import { useStockSummary } from "../hooks";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
  Table,
} from "../../../components/ui/index";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getErrorMessage } from "../../../lib/api";

export default function StockSummaryPage() {
  const { productId } = useParams();
  const { data, isLoading, isError, error, refetch } =
    useStockSummary(productId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-64 rounded-[20px] bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <EmptyState
        variant="error"
        title="Ringkasan stok tidak tersedia"
        description={
          error ? getErrorMessage(error) : "Data stok tidak ditemukan."
        }
        action={
          <div className="flex gap-2">
            <Link to="/stocks">
              <Button variant="secondary">Kembali ke Stok</Button>
            </Link>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const product = data.product;
  const locations = data.locations ?? [];

  const columns = [
    {
      key: "location",
      header: "Lokasi",
      render: (row) => (
        <div>
          <p className="font-semibold text-text-primary font-mono text-[13px]">
            {row.location?.code ?? row.location_code ?? "-"}
          </p>
          <p className="text-[11px] text-text-muted">
            {row.location?.zone ? `Zona ${row.location.zone}` : ""}
          </p>
        </div>
      ),
    },

    {
      key: "quantity",
      header: "Stok",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.quantity ?? 0}
        </span>
      ),
    },

    {
      key: "reserved_quantity",
      header: "Direservasi",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.reserved_quantity ?? 0}
        </span>
      ),
    },

    {
      key: "available_quantity",
      header: "Tersedia",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums font-bold text-positive">
          {row.available_quantity ?? 0}
        </span>
      ),
    },
  ];

  return (
    <div>
      <Link
        to="/stocks"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Stok
      </Link>

      <PageHeader
        title={product?.name ?? "Ringkasan Stok"}
        description={product?.sku ? `SKU: ${product.sku}` : undefined}
        actions={
          product?.id ? (
            <Link to={`/products/${product.id}`}>
              <Button
                variant="secondary"
                rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                Detail Produk
              </Button>
            </Link>
          ) : null
        }
      />

      {/* KPI Ringkas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <Card className="bg-surface-subtle!">
          <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
            Total Stok
          </p>
          <p className="text-[22px] font-bold text-text-primary tabular-nums mt-1">
            {data.total_quantity ?? 0}
          </p>
        </Card>

        <Card className="bg-surface-subtle!">
          <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
            Direservasi
          </p>
          <p className="text-[22px] font-bold text-text-secondary tabular-nums mt-1">
            {data.total_reserved ?? 0}
          </p>
        </Card>

        <Card className="bg-positive/5! border-positive/20">
          <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
            Tersedia
          </p>
          <p className="text-[22px] font-bold text-positive tabular-nums mt-1">
            {data.total_available ??
              (data.total_quantity ?? 0) - (data.total_reserved ?? 0)}
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="text-[16px] font-semibold text-text-primary mb-4">
          Distribusi per Lokasi
        </h3>
        <Table
          columns={columns}
          data={locations}
          emptyTitle="Belum ada stok"
          emptyDescription="Produk ini belum memiliki stok di lokasi mana pun."
        />
      </Card>
    </div>
  );
}
