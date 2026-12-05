import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productDefaultValues, productSchema } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select } from "../../../components/ui/index";

export default function ProductForm(props) {
  const { initialValues, categories, onSubmit, onCancel, isSaving } = props;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: initialValues
      ? {
          category_id: String(
            initialValues.category_id ?? initialValues.category?.id ?? "",
          ),
          sku: initialValues.sku ?? "",
          barcode: initialValues.barcode ?? "",
          name: initialValues.name ?? "",
          unit: initialValues.unit ?? "pcs",
          min_stock: initialValues.min_stock ?? 0,
          is_active: Boolean(initialValues.is_active),
        }
      : productDefaultValues,
  });

  async function handleValidValidation(values) {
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
      onSubmit={handleSubmit(handleValidValidation)}
      noValidate
      className="space-y-4"
    >
      <Select
        label="Kategori"
        required
        error={errors.category_id?.message}
        {...register("category_id")}
      >
        <option value="">Pilih kategori</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="SKU"
          required
          placeholder="Contoh: ELK-001"
          error={errors.sku?.message}
          {...register("sku")}
        />

        <Input
          label="Barcode"
          placeholder="Opsional"
          error={errors.barcode?.message}
          {...register("barcode")}
        />
      </div>

      <Input
        label="Nama Produk"
        required
        placeholder="Contoh: Kabel HDMI 2m"
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Satuan"
          required
          placeholder="pcs / box / kg"
          error={errors.unit?.message}
          {...register("unit")}
        />

        <Input
          label="Stok Minimum"
          type="text"
          inputMode="numeric"
          min={0}
          step={1}
          error={errors.min_stock?.message}
          {...register("min_stock")}
        />
      </div>

      {/* toggle is active */}
      <label className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-subtle border border-border-subtle cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4 rounded border-border-subtle accent-brand"
          {...register("is_active")}
        />

        <div>
          <p className="text-[13px] font-semibold text-text-primary">
            Produk aktif
          </p>
          <p className="text-[11.5px] text-text-secondary">
            Produk nonaktif tidak bisa dipilih di PO / SO baru.
          </p>
        </div>
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {initialValues?.id ? "Simpan Perubahan" : "Simpan Produk"}
        </Button>
      </div>
    </form>
  );
}
