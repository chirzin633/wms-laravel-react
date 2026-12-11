import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useCreateSalesOrder, useSalesOrders } from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { useCustomers } from "../../customers/hooks";
import { useProducts } from "../../products/hooks";
import { showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import { formatDate } from "../../../lib/format";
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
import SalesOrderFormModal from "../components/SalesOrderFormModal";
import SalesOrderForm from "../components/SalesOrderForm";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "confirmed", label: "Confirmed" },
  { value: "picking", label: "Picking" },
  { value: "shipped", label: "Shipped" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default function SalesOrderListPage() {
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
    useSalesOrders({
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
      status: status || undefined,
    });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const { data: customersData } = useCustomers({ per_page: 100 });
  const customers = customersData?.items ?? [];
  const { data: productsData } = useProducts({ per_page: 100 });
  const products = productsData?.items ?? [];

  const createMutation = useCreateSalesOrder();
  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(values) {
    try {
      await createMutation.mutateAsync(values);
      await showSuccess("Sales Order berhasil dibuat.");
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
      return next;
    });
  }

  const columns = [
    {
      key: "code",
      header: "Kode SO",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/sales-orders/${row.id}`)}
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
      key: "customer",
      header: "Customer",
      render: (row) => (
        <span className="text-[13px] text-text-primary">
          {row.customer?.name ?? "-"}
        </span>
      ),
    },

    {
      key: "status",
      header: "Status",
      render: (row) => <Badge status={row.status} />,
    },

    {
      key: "items_count",
      header: "Jumlah Item",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.items?.length ?? row.items_count ?? 0} item
        </span>
      ),
    },

    {
      key: "actions",
      header: "",
      render: (row) =>
        (row.status === "confirmed" || row.status === "picking") &&
        canOperate ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(`/sales-orders/${row.id}/picking`)}
          >
            Pick
          </Button>
        ) : null,
    },
  ];

  const addButton = canOperate ? (
    <Button
      leftIcon={<Plus className="w-4 h-4" />}
      onClick={() => setModalOpen(true)}
    >
      Buat Sales Order
    </Button>
  ) : null;

  const hasFilter = search || status;

  return (
    <div>
      <PageHeader
        title="Sales Order"
        description="Kelola pesanan penjualan. Confirm SO untuk membuat Picking List otomatis."
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari kode SO..."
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
              queryClient.invalidateQueries({ queryKey: ["sales-orders"] })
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
          hasFilter ? "Sales Order tidak ditemukan" : "Belum ada Sales Order"
        }
        emptyDescription={
          hasFilter
            ? "Coba ubah filter atau kata kunci."
            : "Buat SO pertama untuk memulai alur penjualan."
        }
        emptyAction={
          !hasFilter && canOperate ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setModalOpen(true)}
            >
              Buat Sales Order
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

      <SalesOrderFormModal
        open={modalOpen}
        title="Buat Sales Order"
        onClose={() => setModalOpen(false)}
      >
        <SalesOrderForm
          customers={customers}
          products={products}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isSaving={createMutation.isPending}
        />
      </SalesOrderFormModal>
    </div>
  );
}
