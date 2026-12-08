import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./../../../hooks/useAuth";
import { Link, useSearchParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { useAdjustStock, useStocks } from "../hooks";
import { useProducts } from "../../products/hooks";
import { useCategories } from "../../categories/hooks";
import { useWarehouses } from "../../warehouses/hooks";
import { useLocations } from "../../locations/hooks";
import { confirmAction, showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";
import { Plus, RotateCw, Search, SlidersHorizontal } from "lucide-react";
import StockAdjustmentModal from "../components/StockAdjustmentModal";
import StockAdjustmentForm from "../components/StockAdjustmentForm";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";

export default function StockListPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const warehouseId = searchParams.get("warehouse_id") ?? "";
  const locationId = searchParams.get("location_id") ?? "";
  const categoryId = searchParams.get("category_id") ?? "";
  const lowStock = searchParams.get("low_stock") === "true";

  const [searchInput, setSearchInput] = useState(search);
  const [debouncedSearch] = useDebounce(searchInput, 300);
  const [viewMode, setViewMode] = useState("product");

  const effectiveViewMode = locationId ? "location" : viewMode;

  const { data, isLoading, isError, error, refetch, isFetching } = useStocks({
    page,
    per_page: effectiveViewMode === "product" ? 100 : DEFAULT_PER_PAGE,
    search: search || undefined,
    warehouse_id: warehouseId || undefined,
    location_id: locationId || undefined,
    category_id: categoryId || undefined,
    low_stock: lowStock ? true : undefined,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const displayItems = useMemo(() => {
    if (effectiveViewMode === "location") {
      return items;
    }

    const grouped = new Map();
    for (const row of items) {
      const existing = grouped.get(row.product_id);

      if (!existing) {
        grouped.set(row.product_id, {
          ...row,
          quantity: row.quantity ?? 0,
          reserved_quantity: row.reserved_quantity ?? 0,
          available_quantity: row.available_quantity ?? 0,
          locations_list: row.location?.code
            ? [
                {
                  code: row.location.code,
                  available: row.available_quantity ?? 0,
                },
              ]
            : [],
        });
      } else {
        existing.quantity += row.quantity ?? 0;
        existing.reserved_quantity += row.reserved_quantity ?? 0;
        existing.available_quantity += row.available_quantity ?? 0;

        if (row.location?.code) {
          existing.locations_list.push({
            code: row.location.code,
            available: row.available_quantity ?? 0,
          });
        }
      }
    }

    return Array.from(grouped.values());
  }, [items, effectiveViewMode]);

  useEffect(() => {
    if (debouncedSearch === search) {
      return;
    }

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (debouncedSearch) {
        next.set("search", debouncedSearch);
      } else {
        next.delete("search");
      }
      next.set("page", "1");
      return next;
    });
  }, [debouncedSearch, search, setSearchParams]);

  const { data: productsData } = useProducts({ per_page: 100 });
  const products = productsData?.items ?? [];
  const { data: categoriesData } = useCategories({ per_page: 100 });
  const categories = categoriesData?.items ?? [];
  const { data: warehousesData } = useWarehouses();
  const warehouses = Array.isArray(warehousesData)
    ? warehousesData
    : (warehousesData?.items ?? []);
  const { data: locationsData } = useLocations(warehouseId, { per_page: 100 });
  const locations = locationsData?.items ?? [];

  const adjustMutation = useAdjustStock();
  const [modalOpen, setModalOpen] = useState(false);

  async function handleAdjustment(values) {
    const confirmed = await confirmAction({
      title: "Simpan penyesuaian stok?",
      text: `Stok akan diubah sebesar ${
        values.quantity > 0 ? "+" : ""
      }${values.quantity}. Aksi ini tercatat di riwayat pergerakan.`,
      confirmButtonText: "Ya, Simpan",
    });

    if (!confirmed) {
      return;
    }

    try {
      await adjustMutation.mutateAsync(values);
      await showSuccess("Penyesuaian stok berhasil disimpan.");
      setModalOpen(false);
    } catch (error) {
      if (!error.response?.data?.errors) {
        await showError(getErrorMessage(error));
      }
      throw error;
    }
  }

  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      next.set("page", "1");

      if (key === "warehouse_id") {
        next.delete("location_id");
      }

      return next;
    });
  }

  const columns = [
    {
      key: "product",
      header: "Produk",
      render: (row) => (
        <Link to={`/stocks/${row.product_id}`} className="group">
          <p className="font-semibold text-text-primary group-hover:text-brand transition-colors">
            {row.product?.name ?? "-"}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            SKU: {row.product?.sku ?? "-"}
          </p>
        </Link>
      ),
    },

    {
      key: "location",
      header: "Lokasi",
      render: (row) => {
        if (effectiveViewMode === "product") {
          const locs = row.locations_list ?? [];
          if (locs.length === 0) {
            return <span className="text-text-muted">-</span>;
          }
          return (
            <div>
              <p className="text-[12.5px] font-semibold text-text-primary font-mono">
                {locs.map((l) => l.code).join(", ")}
              </p>
              <p className="text-[11px] text-text-muted">
                {locs.length > 1
                  ? `${locs.length} rak`
                  : (row.warehouse?.name ?? "")}
              </p>
            </div>
          );
        }

        return row.location?.code ? (
          <div>
            <p className="text-[13px] font-semibold text-text-primary font-mono">
              {row.location.code}
            </p>
            <p className="text-[11px] text-text-muted">
              {row.warehouse?.name ?? ""}
            </p>
          </div>
        ) : (
          <span className="text-text-muted">-</span>
        );
      },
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
      render: (row) => {
        const available = row.available_quantity ?? 0;
        const isLow =
          row.product?.min_stock != null && available < row.product.min_stock;
        return (
          <span
            className={`text-[13px] tabular-nums font-bold ${
              isLow ? "text-negative" : "text-positive"
            }`}
            title={isLow ? "Stok di bawah minimum" : undefined}
          >
            {available}
            {isLow && <span className="ml-1 text-[10px]">⚠</span>}
          </span>
        );
      },
    },

    {
      key: "status",
      header: "Status",
      render: (row) => {
        const available = row.available_quantity ?? 0;
        const min = row.product?.min_stock ?? 0;
        if (available <= 0) return <Badge status="inactive" label="Habis" />;
        if (available < min) return <Badge status="draft" label="Rendah" />;
        return <Badge status="active" label="Aman" />;
      },
    },
  ];

  const adjustButton = isAdmin ? (
    <Button
      leftIcon={<Plus className="w-4 h-4" />}
      onClick={() => setModalOpen(true)}
    >
      Adjustment Stok
    </Button>
  ) : null;

  const hasFilter =
    search || warehouseId || locationId || categoryId || lowStock;

  return (
    <div>
      <PageHeader
        title="Stok"
        description="Pantau ketersediaan stok per produk dan lokasi. Angka tersedia = stok fisik − direservasi."
        actions={adjustButton}
      />

      {/* Filter bar */}
      <div className="space-y-2 mb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 max-w-sm">
            <Input
              type="search"
              placeholder="Cari produk atau SKU..."
              leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={lowStock ? "primary" : "secondary"}
              onClick={() => setFilter("low_stock", lowStock ? "" : "true")}
              leftIcon={
                <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              }
            >
              Stok Rendah
            </Button>

            <div className="inline-flex rounded-xl border border-border-subtle bg-surface-subtle p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("product")}
                disabled={Boolean(locationId)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                  effectiveViewMode === "product"
                    ? "bg-surface text-brand shadow-xs"
                    : "text-text-secondary hover:text-text-primary disabled:opacity-50"
                }`}
              >
                Per Produk
              </button>
              <button
                type="button"
                onClick={() => setViewMode("location")}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                  effectiveViewMode === "location"
                    ? "bg-surface text-brand shadow-xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Per Rak
              </button>
            </div>

            <Button
              variant="secondary"
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: ["stocks"] })
              }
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

            {hasFilter && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchInput("");
                  setSearchParams({ page: "1" });
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Select
            value={warehouseId}
            onChange={(e) => setFilter("warehouse_id", e.target.value)}
          >
            <option value="">Semua gudang</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </Select>

          <Select
            value={locationId}
            onChange={(e) => setFilter("location_id", e.target.value)}
            disabled={!warehouseId}
            hint={!warehouseId ? "Pilih gudang dulu" : undefined}
          >
            <option value="">Semua lokasi</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.code}
              </option>
            ))}
          </Select>

          <Select
            value={categoryId}
            onChange={(e) => setFilter("category_id", e.target.value)}
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <Table
        columns={columns}
        data={displayItems}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={hasFilter ? "Stok tidak ditemukan" : "Belum ada stok"}
        emptyDescription={
          hasFilter
            ? "Coba ubah filter atau kata kunci."
            : "Stok akan muncul setelah ada Goods Receipt yang diterima."
        }
      />

      {effectiveViewMode === "location" && (
        <Pagination
          meta={meta}
          onPageChange={(p) => {
            setSearchParams((prev) => {
              const next = new URLSearchParams(prev);
              next.set("page", String(p));
              return next;
            });
          }}
        />
      )}

      <StockAdjustmentModal
        open={modalOpen}
        title="Penyesuaian Stok"
        onClose={() => setModalOpen(false)}
      >
        <StockAdjustmentForm
          initialWarehouseId={warehouseId}
          products={products}
          warehouses={warehouses}
          onSubmit={handleAdjustment}
          onCancel={() => setModalOpen(false)}
          isSaving={adjustMutation.isPending}
        />
      </StockAdjustmentModal>
    </div>
  );
}
