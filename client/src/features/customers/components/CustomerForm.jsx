import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { customerDefaultValues, customerSchema } from "./../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Textarea } from "../../../components/ui";

export default function CustomerForm(props) {
  const { initialValues, onSubmit, onCancel, isSaving } = props;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: initialValues
      ? {
          name: initialValues.name ?? "",
          phone: initialValues.phone ?? "",
          email: initialValues.email ?? "",
          address: initialValues.address ?? "",
        }
      : customerDefaultValues,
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
        label="Nama Customer"
        required
        placeholder="Nama customer..."
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="gird grid-cols-1 sm:grid-cols-2 gap-4">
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
          placeholder="budi@contoh.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <Textarea
        label="Alamat"
        rows={3}
        placeholder="Alamat lengkap customer (opsional)"
        error={errors.address?.message}
        {...register("address")}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>

        <Button type="submit" isLoading={isSaving}>
          {initialValues?.id ? "Simpan Perubahan" : "Simpan Customer"}
        </Button>
      </div>
    </form>
  );
}
