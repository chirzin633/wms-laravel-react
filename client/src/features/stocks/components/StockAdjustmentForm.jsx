import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  stockAdjustmentDefaultValues,
  stockAdjustmentSchema,
} from "./../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select, Textarea } from "../../../components/ui/index";
import { useState } from "react";
import { useLocations } from "../../locations/hooks";

export default function StockAdjustmentForm(props) {
  const {
    initialProductId = "",
    initialLocationId = "",
    initialWarehouseId = "",
    products = [],
    warehouses = [],
    onSubmit,
    onCancel,
    isSaving,
  } = props;

  const [selectedWarehouseId, setSelectedWarehouseId] =
    useState(initialWarehouseId);

  const { data: locationsData, isFetching: isFetchingLocations } = useLocations(
    selectedWarehouseId,
    { per_page: 100 },
  );

  const locations = locationsData?.items ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      ...stockAdjustmentDefaultValues,
      product_id: initialProductId || "",
      location_id: initialLocationId || "",
    },
  });

  function handleWarehouseChange(e) {
    const nextWarehouseId = e.target.value;
    setSelectedWarehouseId(nextWarehouseId);
    setValue("location_id", "", { shouldValidate: false });
  }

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
        label="Produk"
        required
        error={errors.product_id?.message}
        {...register("product_id")}
      >
        <option value="">Pilih produk</option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.sku} — {product.name}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Gudang"
          required
          value={selectedWarehouseId}
          onChange={handleWarehouseChange}
        >
          <option value="">Pilih gudang</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name}
            </option>
          ))}
        </Select>

        <Select
          label="Lokasi"
          required
          disabled={!selectedWarehouseId || isFetchingLocations}
          hint={
            !selectedWarehouseId ? "Pilih gudang terlebih dahulu." : undefined
          }
          error={errors.location_id?.message}
          {...register("location_id")}
        >
          <option value="">
            {isFetchingLocations ? "Memuat lokasi..." : "Pilih lokasi"}
          </option>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {location.code}
              {location.zone ? ` (Zona ${location.zone})` : ""}
            </option>
          ))}
        </Select>
      </div>

      <Input
        label="Jumlah Penyesuaian"
        type="text"
        inputMode="numeric"
        required
        placeholder="Positif untuk menambah, negatif untuk mengurangi"
        hint="Tidak boleh 0."
        error={errors.quantity?.message}
        {...register("quantity")}
      />

      <Textarea
        label="Alasan Penyesuaian"
        required
        rows={3}
        placeholder="Contoh: Stock opname, barang rusak, dsb."
        error={errors.reason?.message}
        {...register("reason")}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Simpan Penyesuaian
        </Button>
      </div>
    </form>
  );
}
