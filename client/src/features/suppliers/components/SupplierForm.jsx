import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supplierSchema, supplierDefaultValues } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Input, Textarea, Button } from "../../../components/ui/index";

export default function SupplierForm(props) {
  const { initialValues, onSubmit, onCancel, isSaving } = props;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(supplierSchema),
    defaultValues: initialValues
      ? {
          name: initialValues.name ?? "",
          phone: initialValues.phone ?? "",
          email: initialValues.email ?? "",
          address: initialValues.address ?? "",
        }
      : supplierDefaultValues,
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
      <Input
        label="Nama Supplier"
        required
        placeholder="Contoh: PT Sumber Makmur"
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Telepon"
          type="tel"
          placeholder="08xx xxxx xxxx"
          error={errors.phone?.message}
          {...register("phone")}
        />

        <Input
          label="Email"
          type="email"
          placeholder="supplier@contoh.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <Textarea
        label="Alamat"
        rows={3}
        placeholder="Alamat lengkap supplier (opsional)"
        error={errors.address?.message}
        {...register("address")}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>

        <Button type="submit" isLoading={isSaving}>
          {initialValues?.id ? "Simpan Perubahan" : "Simpan Supplier"}
        </Button>
      </div>
    </form>
  );
}
