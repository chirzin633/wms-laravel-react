import { useEffect, useMemo } from "react";
import {
  createGoodsReceiptSchema,
  goodsReceiptDefaultValues,
} from "./../schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select, Textarea } from "../../../components/ui/index";
import GoodsReceiptItemsFields from "./GoodsReceiptItemsFields";

export default function GoodsReceiptForm(props) {
  const {
    purchaseOrders = [],
    selectedPO,
    locations = [],
    initialPOId = "",
    onSubmit,
    onCancel,
    isSaving,
    onPOChange,
  } = props;

  // Bangun peta remaining per produk dari PO terpilih
  const remainingMap = useMemo(() => {
    if (!selectedPO?.items) return {};
    return selectedPO.items.reduce((acc, item) => {
      const remaining =
        item.remaining ?? item.quantity_ordered - (item.quantity_received ?? 0);
      acc[item.product_id] = remaining;
      return acc;
    }, {});
  }, [selectedPO]);

  // Items dari PO terpilih yang masih punya sisa > 0
  const receivableItems = useMemo(() => {
    if (!selectedPO?.items) return [];
    return selectedPO.items
      .filter((item) => {
        const remaining =
          item.remaining ??
          item.quantity_ordered - (item.quantity_received ?? 0);
        return remaining > 0;
      })
      .map((item) => ({
        product_id: item.product_id,
        product_name: item.product?.name ?? "-",
        sku: item.product?.sku ?? "-",
        remaining:
          item.remaining ??
          item.quantity_ordered - (item.quantity_received ?? 0),
        location_id: "",
        quantity_received: 0,
      }));
  }, [selectedPO]);

  const schema = useMemo(
    () => createGoodsReceiptSchema(remainingMap),
    [remainingMap],
  );

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ...goodsReceiptDefaultValues,
      purchase_order_id: initialPOId || "",
      items: [],
    },
  });

  // saat PO berubah → reset items sesuai PO baru
  useEffect(() => {
    reset((prev) => ({
      ...prev,
      purchase_order_id: selectedPO?.id
        ? String(selectedPO.id)
        : prev.purchase_order_id,
      items: receivableItems,
    }));
  }, [selectedPO?.id, receivableItems, reset]);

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
        label="Purchase Order"
        required
        error={errors.purchase_order_id?.message}
        {...register("purchase_order_id", {
          onChange: (e) => {
            if (onPOChange) {
              onPOChange(e.target.value);
            }
          },
        })}
      >
        <option value="">Pilih Purchase Order</option>
        {purchaseOrders.map((po) => (
          <option key={po.id} value={po.id}>
            {po.code ?? `#${po.id}`} — {po.supplier?.name ?? "-"}
          </option>
        ))}
      </Select>

      <Input
        label="Tanggal Terima"
        type="date"
        required
        error={errors.received_at?.message}
        {...register("received_at")}
      />

      <Textarea
        label="Catatan"
        rows={2}
        placeholder="Catatan penerimaan (opsional)"
        error={errors.notes?.message}
        {...register("notes")}
      />

      <div className="pt-2 border-t border-border-subtle">
        <GoodsReceiptItemsFields
          register={register}
          setValue={setValue}
          getValues={getValues}
          errors={errors}
          items={receivableItems}
          locations={locations}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Simpan Goods Receipt
        </Button>
      </div>
    </form>
  );
}
