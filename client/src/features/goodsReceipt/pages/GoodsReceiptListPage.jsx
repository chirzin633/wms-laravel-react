import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useSearchParams } from "react-router";
import { useCreateGoodsReceipt, useGoodsReceipts } from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import {
  usePurchaseOrder,
  usePurchaseOrders,
} from "../../purchaseOrders/hooks";
import { useEffect, useState } from "react";
import { useWarehouses } from "../../warehouses/hooks";
import { useLocations } from "../../locations/hooks";
import { showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import { formatDate } from "../../../lib/format";
import {
  Button,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";
import { Plus, RotateCw } from "lucide-react";
import GoodsReceiptFormModal from "../components/GoodsReceiptFormModal";
import GoodsReceiptForm from "../components/GoodsReceiptForm";

export default function GoodsReceiptListPage() {
  const { canOperate } = useAuth();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const poFilter = searchParams.get("purchase_order_id") ?? "";
  const prefillPOId = searchParams.get("po_id") ?? "";

  const { data, isLoading, isError, error, refetch, isFetching } =
    useGoodsReceipts({
      page,
      per_page: DEFAULT_PER_PAGE,
      purchase_order_id: poFilter || undefined,
    });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const { data: poApprovedData } = usePurchaseOrders({
    per_page: 100,
    status: "approved",
  });

  const { data: poPartialData } = usePurchaseOrders({
    per_page: 100,
    status: "partial_received",
  });

  const receivablePOs = [
    ...(poApprovedData?.items ?? []),
    ...(poPartialData?.items ?? []),
  ];

  const [modal, setModal] = useState({ open: false, poId: "" });
  const { data: selectedPO } = usePurchaseOrder(modal.poId || undefined);

  const { data: warehousesData } = useWarehouses();
  const warehouses = Array.isArray(warehousesData)
    ? warehousesData
    : (warehousesData?.items ?? []);

  const primaryWarehouseId = warehouses[0]?.id;
  const { data: locationsData } = useLocations(primaryWarehouseId, {
    per_page: 100,
  });

  const locations = (locationsData?.items ?? []).filter(
    (loc) => loc.type === "storage" || loc.type === "receiving",
  );

  const createMutation = useCreateGoodsReceipt();

  useEffect(() => {
    if (prefillPOId && !modal.open) {
      setModal({ open: true, poId: prefillPOId });
    }
  }, [prefillPOId]);

  function openModal(poId = "") {
    setModal({ open: true, poId });
  }

  function closeModal() {
    setModal({ open: false, poId: "" });
    // Bersihkan query po_id jika ada
    if (prefillPOId) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete("po_id");
        return next;
      });
    }
  }

  async function handleSubmit(values) {
    try {
      await createMutation.mutateAsync(values);
      await showSuccess(
        "Goods Receipt berhasil disimpan. Stok telah bertambah.",
      );
      closeModal();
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
      if (value) next.set(key, value);
      else next.delete(key);
      next.set("page", "1");
      return next;
    });
  }

  const columns = [
    {
      key: "received_at",
      header: "Tanggal Terima",
      render: (row) => (
        <span className="text-[12.5px] text-text-secondary">
          {formatDate(row.received_at)}
        </span>
      ),
    },

    {
      key: "purchase_order",
      header: "Purchase Order",
      render: (row) => (
        <div>
          <p className="font-semibold text-text-primary font-mono text-[13px]">
            {row.purchase_order?.code ?? `#${row.purchase_order_id}`}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            {row.purchase_order?.supplier?.name ?? ""}
          </p>
        </div>
      ),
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
      key: "total_quantity",
      header: "Total Diterima",
      className: "text-right",
      render: (row) => {
        const total =
          row.total_quantity ??
          (row.items ?? []).reduce(
            (sum, item) => sum + (item.quantity_received ?? 0),
            0,
          );
        return (
          <span className="text-[13px] tabular-nums font-semibold text-positive">
            +{total}
          </span>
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

  const addButton = canOperate ? (
    <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>
      Buat Goods Receipt
    </Button>
  ) : null;

  return (
    <div>
      <PageHeader
        title="Goods Receipt"
        description="Catat penerimaan barang dari Purchase Order. Stok bertambah otomatis setelah disimpan."
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Select
            value={poFilter}
            onChange={(e) => setFilter("purchase_order_id", e.target.value)}
          >
            <option value="">Semua Purchase Order</option>
            {receivablePOs.map((po) => (
              <option key={po.id} value={po.id}>
                {po.code ?? `#${po.id}`} — {po.supplier?.name ?? "-"}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["goods-receipts"] })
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

          {poFilter && (
            <Button
              variant="ghost"
              onClick={() => setSearchParams({ page: "1" })}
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
          poFilter
            ? "GR tidak ditemukan untuk PO ini"
            : "Belum ada Goods Receipt"
        }
        emptyDescription={
          poFilter
            ? "Belum ada penerimaan untuk Purchase Order ini."
            : "Buat Goods Receipt pertama setelah ada PO yang di-approve."
        }
        emptyAction={
          !poFilter && canOperate ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => openModal()}
            >
              Buat Goods Receipt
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

      <GoodsReceiptFormModal
        open={modal.open}
        title="Buat Goods Receipt"
        onClose={closeModal}
      >
        <GoodsReceiptForm
          purchaseOrders={receivablePOs}
          selectedPO={selectedPO}
          locations={locations}
          initialPOId={modal.poId}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending}
          onPOChange={(poId) =>
            setModal((prev) => (prev.poId === poId ? prev : { ...prev, poId }))
          }
        />
      </GoodsReceiptFormModal>
    </div>
  );
}
