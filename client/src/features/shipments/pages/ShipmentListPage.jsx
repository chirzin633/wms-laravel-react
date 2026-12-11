import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useCreateShipment, useShipments } from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { useSalesOrders } from "../../salesOrders/hooks";
import { showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import { formatDate } from "../../../lib/format";
import {
  Button,
  Input,
  PageHeader,
  Pagination,
  Table,
} from "../../../components/ui/index";
import { Plus, RotateCw, Search } from "lucide-react";
import ShipmentFormModal from "../components/ShipmentFormModal";
import ShipmentForm from "../components/ShipmentForm";

export default function ShipmentListPage() {
  const { canOperate } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const prefillSOId = searchParams.get("so_id") ?? "";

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

  const { data, isLoading, isError, error, refetch, isFetching } = useShipments(
    {
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
    },
  );

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const { data: soPickingData } = useSalesOrders({
    per_page: 100,
    status: "picking",
  });

  const readySalesOrders = (soPickingData?.items ?? []).filter(
    (so) => so.picking_list?.status === "done" && !so.shipment,
  );

  const createMutation = useCreateShipment();
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [selectedSOId, setSelectedSOId] = useState("");

  const isModalOpen = manualModalOpen || Boolean(prefillSOId);
  const activeSOId = prefillSOId || selectedSOId;

  useEffect(() => {
    if (prefillSOId && !modal.open) {
      setModal({ open: true, soId: prefillSOId });
    }
  }, [prefillSOId]);

  function openModal(soId = "") {
    setSelectedSOId(soId);
    setManualModalOpen(true);
  }

  function closeModal() {
    setManualModalOpen(false);
    setSelectedSOId("");

    if (prefillSOId) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete("so_id");
        return next;
      });
    }
  }

  async function handleSubmit(values) {
    try {
      await createMutation.mutateAsync(values);
      await showSuccess("Shipment berhasil dibuat. Stok telah berkurang.");
      closeModal();
    } catch (err) {
      if (!err.response?.data?.errors) {
        await showError(getErrorMessage(err));
      }
      throw err;
    }
  }

  const columns = [
    {
      key: "code",
      header: "Kode Shipment",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/shipments/${row.id}`)}
          className="text-left group"
        >
          <p className="font-semibold text-text-primary font-mono text-[13px] group-hover:text-brand transition-colors">
            {row.code ?? `#${row.id}`}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            {formatDate(row.shipped_at)}
          </p>
        </button>
      ),
    },

    {
      key: "sales_order",
      header: "Sales Order",
      render: (row) => (
        <div>
          <p className="text-[13px] font-mono text-text-primary">
            {row.sales_order?.code ?? `#${row.sales_order_id}`}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            {row.sales_order?.customer?.name ?? ""}
          </p>
        </div>
      ),
    },

    {
      key: "courier",
      header: "Kurir",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">
          {row.courier ?? "-"}
        </span>
      ),
    },

    {
      key: "tracking_no",
      header: "No. Resi",
      render: (row) => (
        <span className="text-[12.5px] font-mono text-text-primary">
          {row.tracking_no ?? "-"}
        </span>
      ),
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

  const addButton = canOperate ? (
    <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>
      Buat Shipment
    </Button>
  ) : null;

  return (
    <div>
      <PageHeader
        title="Shipment"
        description="Catat pengiriman barang ke customer. Stok berkurang otomatis setelah disimpan."
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari kode shipment atau resi..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["shipments"] })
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

          {search && (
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
        emptyTitle={search ? "Shipment tidak ditemukan" : "Belum ada shipment"}
        emptyDescription={
          search
            ? `Tidak ada shipment yang cocok dengan "${search}".`
            : "Buat shipment pertama setelah ada Sales Order yang selesai di-pick."
        }
        emptyAction={
          !search && canOperate ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => openModal()}
            >
              Buat Shipment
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

      <ShipmentFormModal
        open={isModalOpen}
        title="Buat Shipment"
        onClose={closeModal}
      >
        <ShipmentForm
          readySalesOrders={readySalesOrders}
          initialSalesOrderId={activeSOId}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending}
        />
      </ShipmentFormModal>
    </div>
  );
}
