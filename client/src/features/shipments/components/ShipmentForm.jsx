import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { shipmentDefaultValues, shipmentSchema } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select } from "../../../components/ui/index";
import { useSalesOrder } from "../../salesOrders/hooks";

export default function ShipmentForm(props) {
  const {
    readySalesOrders = [],
    initialSalesOrderId = "",
    onSubmit,
    onCancel,
    isSaving,
  } = props;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      ...shipmentDefaultValues,
      sales_order_id: initialSalesOrderId || "",
    },
  });

  const { data: prefilledSO } = useSalesOrder(initialSalesOrderId);

  const selectableOrders = useMemo(() => {
    if (!prefilledSO) {
      return readySalesOrders;
    }

    const exists = readySalesOrders.some(
      (so) => String(so.id) === String(prefilledSO.id),
    );
    return exists ? readySalesOrders : [prefilledSO, ...readySalesOrders];
  }, [readySalesOrders, prefilledSO]);

  useEffect(() => {
    if (initialSalesOrderId) {
      setValue("sales_order_id", String(initialSalesOrderId));
    }
  }, [initialSalesOrderId, setValue]);

  async function handleValidSubmit(values) {
    try {
      await onSubmit(values);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, messages]) => {
          setError(field, { message: messages[0] });
        });
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleValidSubmit)}
      noValidate
      className="space-y-4"
    >
      <Select
        label="Sales Order"
        required
        error={errors.sales_order_id?.message}
        {...register("sales_order_id")}
        disabled={Boolean(initialSalesOrderId)}
      >
        <option value="">Pilih Sales Order</option>
        {selectableOrders.map((so) => (
          <option key={so.id} value={so.id}>
            {so.code ?? `#${so.id}`} — {so.customer?.name ?? "-"}
          </option>
        ))}
      </Select>

      {selectableOrders.length === 0 && !initialSalesOrderId && (
        <div className="px-3.5 py-2.5 rounded-xl bg-accent/10 border border-accent/30 text-[12px] font-medium text-brand">
          Tidak ada Sales Order yang siap dikirim. Picking harus selesai
          terlebih dahulu.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Kurir"
          required
          placeholder="Contoh: JNE, J&T, SiCepat"
          error={errors.courier?.message}
          {...register("courier")}
        />
        <Input
          label="Nomor Resi"
          required
          placeholder="Nomor tracking pengiriman"
          error={errors.tracking_no?.message}
          {...register("tracking_no")}
        />
      </div>

      <Input
        label="Tanggal Kirim"
        type="date"
        required
        error={errors.shipped_at?.message}
        {...register("shipped_at")}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button
          type="submit"
          isLoading={isSaving}
          disabled={selectableOrders.length === 0 && !initialSalesOrderId}
        >
          Simpan Shipment
        </Button>
      </div>
    </form>
  );
}
