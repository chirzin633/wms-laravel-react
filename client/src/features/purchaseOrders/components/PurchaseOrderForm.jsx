import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { purchaseOrderDefaultValues, purchaseOrderSchema } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select, Textarea } from "../../../components/ui/index";
import PurchaseOrderItemsFields from "./PurchaseOrderItemsFields";

export default function PurchaseOrderForm(props) {
  const { suppliers = [], products = [], onSubmit, onCancel, isSaving } = props;

  const {
    register,
    handleSubmit,
    setError,
    watch,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: purchaseOrderDefaultValues,
  });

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
        label="Supplier"
        required
        error={errors.supplier_id?.message}
        {...register("supplier_id")}
      >
        <option value="">Pilih supplier</option>
        {suppliers.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Tanggal Pesanan"
          type="date"
          required
          error={errors.ordered_at?.message}
          {...register("ordered_at")}
        />

        <Input
          label="Perkiraan Tiba"
          type="date"
          hint="Opsional."
          error={errors.expected_at?.message}
          {...register("expected_at")}
        />
      </div>

      <Textarea
        label="Catatan"
        rows={2}
        placeholder="Catatan tambahan untuk supplier (opsional)"
        error={errors.notes?.message}
        {...register("notes")}
      />

      <div className="pt-2 border-t border-border-subtle">
        <PurchaseOrderItemsFields
          control={control}
          register={register}
          watch={watch}
          errors={errors}
          products={products}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Simpan Purchase Order
        </Button>
      </div>
    </form>
  );
}
