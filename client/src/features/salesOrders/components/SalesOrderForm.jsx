import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { salesOrderDefaultValues, salesOrderSchema } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select, Textarea } from "../../../components/ui/index";
import SalesOrderItemsFields from "./SalesOrderItemsFields";

export default function SalesOrderForm(props) {
  const { customers = [], products = [], onSubmit, onCancel, isSaving } = props;

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(salesOrderSchema),
    defaultValues: salesOrderDefaultValues,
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
        label="Customer"
        required
        error={errors.customer_id?.message}
        {...register("customer_id")}
      >
        <option value="">Pilih customer</option>
        {customers.map((customer) => (
          <option key={customer.id} value={customer.id}>
            {customer.name}
          </option>
        ))}
      </Select>

      <Input
        label="Tanggal Pesanan"
        type="date"
        required
        error={errors.ordered_at?.message}
        {...register("ordered_at")}
      />

      <Textarea
        label="Catatan"
        rows={2}
        placeholder="Catatan tambahan (opsional)"
        error={errors.notes?.message}
        {...register("notes")}
      />

      <div className="pt-2 border-t border-border-subtle">
        <SalesOrderItemsFields
          control={control}
          register={register}
          errors={errors}
          products={products}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Simpan Sales Order
        </Button>
      </div>
    </form>
  );
}
