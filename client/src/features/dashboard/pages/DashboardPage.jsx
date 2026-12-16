import { useState } from "react";
import { useDashboard } from "../hooks";
import {
  Button,
  Card,
  ChartCard,
  EmptyState,
  PageHeader,
  Select,
} from "../../../components/ui/index";
import { getErrorMessage } from "../../../lib/api";
import { AlertTriangle, Boxes, Clock, Package, RotateCw } from "lucide-react";
import KpiCard from "../components/KpiCard";
import InboundOutboundChart from "../components/InboundOutboundChart";
import SectionUsageChart from "../components/SectionUsageChart";
import LowStockTable from "../components/LowStockTable";
import RecentActivityList from "../components/RecentActivityList";
import StockByCategoryChart from "../components/StockByCategoryChart";
import { Link } from "react-router";

const DAYS_OPTIONS = [
  { value: 7, label: "7 hari terakhir" },
  { value: 14, label: "14 hari terakhir" },
  { value: 30, label: "30 hari terakhir" },
];

export default function DashboardPage() {
  const [days, setDays] = useState(7);
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboard(days);

  if (isLoading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-[14px] bg-surface-subtle animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-96 rounded-[20px] bg-surface-subtle animate-pulse" />
          <div className="h-96 rounded-[20px] bg-surface-subtle animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        variant="error"
        title="Gagal memuat dashboard"
        description={getErrorMessage(error)}
        action={<Button onClick={() => refetch()}>Coba Lagi</Button>}
      />
    );
  }

  const d = data ?? {};
  const s = d.summary ?? {};

  const sectionUsage = d.section_usage ?? {
    percent: 0,
    name: "Location Used",
    occupied: 0,
    total: 0,
  };

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Ringkasan operasional gudang dan aktivitas terkini."
        actions={
          <div className="flex items-center gap-2">
            <Select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="min-w-40"
            >
              {DAYS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
            <Button
              variant="secondary"
              onClick={() => refetch()}
              disabled={isFetching}
              leftIcon={
                <RotateCw
                  className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
                  strokeWidth={1.5}
                />
              }
            >
              Refresh
            </Button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <KpiCard
          label="Total SKU"
          value={s.total_sku ?? 0}
          icon={Package}
          tone="brand"
        />

        <KpiCard
          label="Total Stok"
          value={(s.total_stock ?? 0).toLocaleString("id-ID")}
          icon={Boxes}
          tone="default"
        />

        <KpiCard
          label="Stok Rendah"
          value={s.low_stock_count ?? 0}
          icon={AlertTriangle}
          tone={s.low_stock_count > 0 ? "negative" : "positive"}
        />

        <KpiCard
          label="Pesanan Tertunda"
          value={s.pending_orders ?? 0}
          icon={Clock}
          tone={s.pending_orders > 0 ? "brand" : "positive"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <ChartCard
          title="Barang Masuk vs Keluar"
          subtitle={`${days} hari terakhir`}
          isLoading={isLoading}
          isEmpty={(d.inbound_vs_outbound ?? []).length === 0}
          emptyText="Belum ada pergerakan stok."
          className="lg:col-span-2"
        >
          <InboundOutboundChart data={d.inbound_vs_outbound ?? []} />
        </ChartCard>

        <ChartCard
          title="Stok per Kategori"
          subtitle="Distribusi stok saat ini"
          isLoading={isLoading}
          isEmpty={(d.stock_by_category ?? []).length === 0}
          emptyText="Belum ada data kategori."
        >
          <StockByCategoryChart data={d.stock_by_category ?? []} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <ChartCard
          title="Kapasitas Gudang"
          subtitle={
            sectionUsage.total > 0
              ? `${sectionUsage.occupied} dari ${sectionUsage.total} lokasi terpakai`
              : "Persentase lokasi terpakai"
          }
          isLoading={isLoading}
        >
          <SectionUsageChart
            percent={sectionUsage.percent ?? 0}
            label={sectionUsage.name ?? "Location Used"}
          />
        </ChartCard>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-semibold text-text-primary">
                Stok Rendah
              </h3>
              <p className="text-[12px] text-text-secondary mt-0.5">
                5 produk dengan stok paling kritis
              </p>
            </div>
            <Link
              to="/stocks?low_stock=true"
              className="text-[12px] font-semibold text-brand hover:underline"
            >
              Lihat semua →
            </Link>
          </div>
          <LowStockTable items={(d.low_stock ?? []).slice(0, 5)} />
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-[16px] font-semibold text-text-primary">
                Aktivitas Terakhir
              </h3>
              <p className="text-[12px] text-text-secondary mt-0.5">
                10 pergerakan stok terbaru
              </p>
            </div>
            <Link
              to="/stock-movements"
              className="text-[12px] font-semibold text-brand hover:underline"
            >
              Lihat semua →
            </Link>
          </div>
          <RecentActivityList items={(d.recent_movements ?? []).slice(0, 10)} />
        </Card>
      </div>
    </div>
  );
}
