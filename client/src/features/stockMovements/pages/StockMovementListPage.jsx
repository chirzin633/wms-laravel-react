import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebounce } from "use-debounce";
import { useStockMovements } from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";
import { ArrowDownRight, ArrowUpRight, RotateCw, Search } from "lucide-react";
import { getErrorMessage } from "../../../lib/api";
import { formatDate } from "../../../lib/format";

const MOVEMENT_TYPE_LABELS = {
  in: "Masuk",
  out: "Keluar",
  adjustment: "Penyesuaian",
  transfer: "Transfer",
};

export default function StockMovementListPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const type = searchParams.get("type") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const [debouncedSearch] = useDebounce(searchInput, 300);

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

  const { data, isLoading, isError, error, refetch, isFetching } =
    useStockMovements({
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
      type: type || undefined,
      from: from || undefined,
      to: to || undefined,
    });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      next.set("page", "1");
      return next;
    });
  }

  const columns = [
    {
      key: "created_at",
      header: "Tanggal",
      render: (row) => (
        <span className="text-[12.5px] text-text-secondary">
          {formatDate(row.created_at)}
        </span>
      ),
    },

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
      key: "type",
      header: "Tipe",
      render: (row) => (
        <Badge
          status={row.type}
          label={MOVEMENT_TYPE_LABELS[row.type] ?? row.type}
        />
      ),
    },

    {
      key: "quantity",
      header: "Jumlah",
      className: "text-right",
      render: (row) => {
        const isPositive =
          row.type === "in" || (row.type === "adjustment" && row.quantity > 0);
        const isNegative =
          row.type === "out" || (row.type === "adjustment" && row.quantity < 0);
        return (
          <span
            className={`inline-flex items-center gap-1 text-[13px] tabular-nums font-semibold ${
              isPositive
                ? "text-positive"
                : isNegative
                  ? "text-negative"
                  : "text-text-primary"
            }`}
          >
            {isPositive && (
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            )}
            {isNegative && (
              <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={2} />
            )}
            {row.quantity > 0 ? `+${row.quantity}` : row.quantity}
          </span>
        );
      },
    },

    {
      key: "location",
      header: "Lokasi",
      render: (row) =>
        row.location?.code ? (
          <span className="text-[12.5px] font-mono text-text-primary">
            {row.location.code}
          </span>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },

    {
      key: "reference",
      header: "Referensi",
      render: (row) => {
        const refLabel = row.reference ?? row.reference_code ?? null;
        return refLabel ? (
          <span className="text-[12.5px] text-text-primary font-medium">
            {refLabel}
          </span>
        ) : (
          <span className="text-text-muted">-</span>
        );
      },
    },

    {
      key: "created_by",
      header: "Oleh",
      render: (row) => (
        <span className="text-[12.5px] text-text-secondary">
          {row.created_by?.name ?? row.user?.name ?? "-"}
        </span>
      ),
    },
  ];

  const hasFilter = search || type || from || to;

  return (
    <div>
      <PageHeader
        title="Riwayat Pergerakan Stok"
        description="Semua perubahan stok tercatat di sini: penerimaan, pengeluaran, dan penyesuaian."
      />

      <div className="space-y-2 mb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 max-w-sm">
            <Input
              type="search"
              placeholder="Cari produk atau referensi..."
              leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: ["stock-movements"] })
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
            value={type}
            onChange={(e) => setFilter("type", e.target.value)}
          >
            <option value="">Semua tipe</option>
            {Object.entries(MOVEMENT_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>

          <Input
            type="date"
            value={from}
            onChange={(e) => setFilter("from", e.target.value)}
            placeholder="Dari tanggal"
          />

          <Input
            type="date"
            value={to}
            onChange={(e) => setFilter("to", e.target.value)}
            placeholder="Sampai tanggal"
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={items}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={
          hasFilter ? "Pergerakan tidak ditemukan" : "Belum ada pergerakan stok"
        }
        emptyDescription={
          hasFilter
            ? "Coba ubah filter atau rentang tanggal."
            : "Pergerakan akan tercatat setelah ada Goods Receipt, Shipment, atau Adjustment."
        }
      />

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
    </div>
  );
}
