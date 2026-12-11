import { Link, useParams } from "react-router";
import {
  useLookupLocation,
  useLookupProduct,
  usePickingList,
  usePickItems,
} from "../hooks";
import { useSalesOrder } from "../../salesOrders/hooks";
import { useState } from "react";
import { getErrorMessage } from "../../../lib/api";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "../../../components/ui/index";
import { showError, showSuccess } from "../../../lib/alert";
import { ArrowLeft, PackageCheck } from "lucide-react";
import PickingSummary from "../components/PickingSummary";
import PickingScanInput from "../components/PickingScanInput";
import PickingItemRow from "../components/PickingItemRow";

export default function PickingPage() {
  const { salesOrderId } = useParams();

  const {
    data: pickingList,
    isLoading,
    isError,
    error,
    refetch,
  } = usePickingList(salesOrderId);
  const { data: salesOrder } = useSalesOrder(salesOrderId);

  const lookupProductMutation = useLookupProduct();
  const lookupLocationMutation = useLookupLocation();
  const pickMutation = usePickItems(salesOrderId);

  const [pendingPicks, setPendingPicks] = useState([]);

  const items = pickingList?.items ?? [];

  async function handleScan(values) {
    let product;
    let location;

    try {
      [product, location] = await Promise.all([
        lookupProductMutation.mutateAsync(values.sku),
        lookupLocationMutation.mutateAsync(values.location_code),
      ]);
    } catch (error) {
      return {
        success: false,
        message:
          getErrorMessage(error) || "Produk atau lokasi tidak ditemukan.",
      };
    }

    const matchedItem = items.find(
      (item) =>
        item.product_id === product.id &&
        (item.location_id === location.id || item.location?.id === location.id),
    );

    if (!matchedItem) {
      return {
        success: false,
        message: `Tidak ada item dengan SKU ${values.sku} di lokasi ${values.location_code} dalam picking list ini.`,
      };
    }

    const serverRemaining =
      matchedItem.remaining ??
      (matchedItem.quantity_ordered ?? 0) - (matchedItem.quantity_picked ?? 0);

    const alreadyScanned = pendingPicks
      .filter((p) => p.picking_item_id === matchedItem.id)
      .reduce((sum, p) => sum + p.quantity_picked, 0);

    const remaining = serverRemaining - alreadyScanned;

    if (values.quantity_picked > remaining) {
      return {
        success: false,
        message: `Jumlah melebihi sisa. Sisa yang bisa di-pick: ${remaining}.`,
      };
    }

    setPendingPicks((prev) => {
      const existingIndex = prev.findIndex(
        (p) => p.picking_item_id === matchedItem.id,
      );

      if (existingIndex !== -1) {
        return prev.map((p, idx) => {
          return idx === existingIndex
            ? {
                ...p,
                quantity_picked: p.quantity_picked + values.quantity_picked,
              }
            : p;
        });
      }

      return [
        ...prev,
        {
          picking_item_id: matchedItem.id,
          sku: product.sku,
          location_code: location.code,
          quantity_picked: values.quantity_picked,
          product_name: product.name,
        },
      ];
    });

    return { success: true };
  }

  // Hapus satu entri dari pending
  function removePending(index) {
    setPendingPicks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmitPicks() {
    if (pendingPicks.length === 0) return;

    try {
      await pickMutation.mutateAsync({
        pickingListId: pickingList.id,
        payload: {
          items: pendingPicks.map((p) => ({
            picking_item_id: p.picking_item_id,
            sku: p.sku,
            location_code: p.location_code,
            quantity_picked: p.quantity_picked,
          })),
        },
      });
      await showSuccess("Picking berhasil disimpan.");
      setPendingPicks([]);
    } catch (err) {
      await showError(getErrorMessage(err));
    }
  }

  const isLoadingAny =
    lookupProductMutation.isPending || lookupLocationMutation.isPending;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-32 rounded-2xl bg-surface-subtle animate-pulse" />
        <div className="h-64 rounded-2xl bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  if (isError || !pickingList) {
    return (
      <EmptyState
        variant="error"
        title="Picking List tidak ditemukan"
        description={
          error
            ? getErrorMessage(error)
            : "Picking List belum dibuat. Confirm Sales Order terlebih dahulu."
        }
        action={
          <div className="flex gap-2">
            <Link to={`/sales-orders/${salesOrderId}`}>
              <Button variant="secondary">Kembali ke SO</Button>
            </Link>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const isDone = pickingList.status === "done";

  return (
    <div>
      <Link
        to={`/sales-orders/${salesOrderId}`}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Sales Order
      </Link>

      <PageHeader
        title="Picking"
        description={
          salesOrder
            ? `Picking untuk ${salesOrder.code ?? `SO #${salesOrder.id}`}`
            : "Proses pengambilan barang dari rak."
        }
        actions={
          isDone ? (
            <Link to={`/sales-orders/${salesOrderId}`}>
              <Button leftIcon={<PackageCheck className="w-4 h-4" />}>
                Selesai — Kembali ke SO
              </Button>
            </Link>
          ) : null
        }
      />

      <div className="mb-4">
        <PickingSummary items={items} status={pickingList.status} />
      </div>

      {/* Scan input — disabled jika sudah selesai */}
      {!isDone ? (
        <div className="mb-4">
          <PickingScanInput
            onScan={handleScan}
            isValidating={isLoadingAny}
            disabled={pickMutation.isPending}
          />
        </div>
      ) : (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-positive/10 border border-positive/30 text-[13px] font-medium text-positive">
          Picking sudah selesai. Semua item telah di-pick.
        </div>
      )}

      {/* daftar item picking list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-semibold text-text-primary">
              Item Picking List
            </h3>
            <span className="text-[11.5px] text-text-muted">
              {items.length} item
            </span>
          </div>
          <div className="space-y-2.5">
            {items.length === 0 ? (
              <p className="text-[12.5px] text-text-muted italic text-center py-6">
                Tidak ada item di picking list ini.
              </p>
            ) : (
              items.map((item, idx) => (
                <PickingItemRow key={item.id} item={item} index={idx} />
              ))
            )}
          </div>
        </Card>

        {/* Panel pending picks (yang belum dikirim) */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[15px] font-semibold text-text-primary">
              Scan Menunggu
            </h3>
            <span className="text-[11.5px] font-semibold text-brand tabular-nums">
              {pendingPicks.length}
            </span>
          </div>

          {pendingPicks.length === 0 ? (
            <p className="text-[12px] text-text-muted italic text-center py-6">
              Belum ada scan. Scan item untuk memulai.
            </p>
          ) : (
            <div className="space-y-2 max-h-100 overflow-y-auto">
              {pendingPicks.map((p, idx) => (
                <div
                  key={`${p.picking_item_id}-${idx}`}
                  className="rounded-xl bg-surface-subtle border border-border-subtle p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-text-primary truncate">
                        {p.product_name}
                      </p>
                      <p className="text-[11px] text-text-secondary mt-0.5">
                        <code className="font-mono">{p.sku}</code> ·{" "}
                        <code className="font-mono">{p.location_code}</code>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] font-bold text-brand tabular-nums">
                        ×{p.quantity_picked}
                      </p>
                      <button
                        type="button"
                        onClick={() => removePending(idx)}
                        className="text-[10.5px] text-negative hover:underline mt-0.5"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-border-subtle">
            <Button
              className="w-full"
              onClick={handleSubmitPicks}
              disabled={pendingPicks.length === 0 || pickMutation.isPending}
              isLoading={pickMutation.isPending}
            >
              Simpan {pendingPicks.length} Pick
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
