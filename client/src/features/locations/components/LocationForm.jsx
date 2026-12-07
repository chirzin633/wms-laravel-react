import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LOCATION_TYPE_LABELS,
  locationDefaultValues,
  locationSchema,
} from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Button, Input, Select } from "../../../components/ui/index";

export default function LocationForm(props) {
  const { initialValues, onSubmit, onCancel, isSaving } = props;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(locationSchema),
    defaultValues: initialValues
      ? {
          code: initialValues.code ?? "",
          zone: initialValues.zone ?? "",
          rack: initialValues.rack ?? "",
          bin: initialValues.bin ?? "",
          type: initialValues.type ?? "storage",
        }
      : locationDefaultValues,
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Kode Lokasi"
          required
          placeholder="Contoh: A1-01"
          hint="Unik per gudang."
          error={errors.code?.message}
          {...register("code")}
        />

        <Select
          label="Tipe"
          required
          error={errors.type?.message}
          {...register("type")}
        >
          {Object.entries(LOCATION_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Zona"
          placeholder="A"
          error={errors.zone?.message}
          {...register("zone")}
        />

        <Input
          label="Rak"
          placeholder="1"
          error={errors.rack?.message}
          {...register("rack")}
        />

        <Input
          label="Bin"
          placeholder="01"
          error={errors.bin?.message}
          {...register("bin")}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>

        <Button type="submit" isLoading={isSaving}>
          {initialValues?.id ? "Simpan Perubahan" : "Simpan Lokasi"}
        </Button>
      </div>
    </form>
  );
}
