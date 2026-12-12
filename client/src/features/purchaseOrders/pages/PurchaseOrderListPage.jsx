import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useCreatePurchaseOrder, usePurchaseOrders } from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { useSuppliers } from "../../suppliers/hooks";
import { useProducts } from "../../products/hooks";
import { showError, showSuccess } from "../../../lib/alert";
import { formatDate, formatDateOnly, formatRupiah } from "../../../lib/format";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";
import { Plus, RotateCw, Search } from "lucide-react";
import { getErrorMessage } from "../../../lib/api";
import PurchaseOrderFormModal from "../components/PurchaseOrderFormModal";
import PurchaseOrderForm from "../components/PurchaseOrderForm";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "approved", label: "Approved" },
  { value: "partial_received", label: "Diterima Sebagian" },
  { value: "fully_received", label: "Diterima Lengkap" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default function PurchaseOrderListPage() {
  const { canOperate } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";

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
    usePurchaseOrders({
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
      status: status || undefined,
    });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const { data: suppliersData } = useSuppliers({ per_page: 100 });
  const suppliers = suppliersData?.items ?? [];
  const { data: productsData } = useProducts({ per_page: 100 });
  const products = productsData?.items ?? [];

  const createMutation = useCreatePurchaseOrder();
  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(values) {
    try {
      await createMutation.mutateAsync(values);
      await showSuccess("Purchase Order berhasil dibuat.");
      setModalOpen(false);
    } catch (err) {
      if (!err.response?.data?.errors) {
        await showError(getErrorMessage(err));
      }
      throw err;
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
      return next;
    });
  }

  const columns = [
    {
      key: "code",
      header: "Kode PO",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/purchase-orders/${row.id}`)}
          className="text-left group"
        >
          <p className="font-semibold text-text-primary font-mono text-[13px] group-hover:text-brand transition-colors">
            {row.code ?? `#${row.id}`}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            {formatDate(row.ordered_at)}
          </p>
        </button>
      ),
    },

    {
      key: "supplier",
      header: "Supplier",
      render: (row) => (
        <span className="text-[13px] text-text-primary">
          {row.supplier?.name ?? "-"}
        </span>
      ),
    },

    {
      key: "status",
      header: "Status",
      render: (row) => <Badge status={row.status} />,
    },

    {
      key: "total_amount",
      header: "Total",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums font-semibold text-text-primary">
          {formatRupiah(row.total_amount ?? 0)}
        </span>
      ),
    },

    {
      key: "expected_at",
      header: "Perkiraan Tiba",
      render: (row) =>
        row.expected_at ? (
          <span className="text-[12.5px] text-text-secondary">
            {formatDateOnly(row.expected_at)}
          </span>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },
  ];

  const addButton = canOperate ? (
    <Button
      leftIcon={<Plus className="w-4 h-4" />}
      onClick={() => setModalOpen(true)}
    >
      Buat Purchase Order
    </Button>
  ) : null;

  const hasFilter = search || status;

  return (
    <div>
      <PageHeader
        title="Purchase Order"
        description="Kelola pesanan pembelian ke supplier. PO harus di-approve admin sebelum bisa diterima."
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari kode PO..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={status}
            onChange={(e) => setFilter("status", e.target.value)}
            className="min-w-45"
          >
            <option value="">Semua status</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["purchase-orders"] })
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

      <Table
        columns={columns}
        data={items}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={
          hasFilter
            ? "Purchase Order tidak ditemukan"
            : "Belum ada Purchase Order"
        }
        emptyDescription={
          hasFilter
            ? "Coba ubah filter atau kata kunci."
            : "Buat PO pertama untuk memulai alur pengadaan."
        }
        emptyAction={
          !hasFilter && canOperate ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setModalOpen(true)}
            >
              Buat Purchase Order
            </Button>
          ) : null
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

      <PurchaseOrderFormModal
        open={modalOpen}
        title="Buat Purchase Order"
        onClose={() => setModalOpen(false)}
      >
        <PurchaseOrderForm
          suppliers={suppliers}
          products={products}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isSaving={createMutation.isPending}
        />
      </PurchaseOrderFormModal>
    </div>
  );
}
