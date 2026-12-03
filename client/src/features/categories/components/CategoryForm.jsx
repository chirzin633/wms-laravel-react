import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categoryDefaultValues, categorySchema } from "../schemas";
import { getFieldErrors } from "../../../lib/api";
import { Input, Button } from "../../../components/ui/index";

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function CategoryForm(props) {
  const { initialValues, onSubmit, onCancel, isSaving } = props;
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: initialValues ?? categoryDefaultValues,
  });

  const nameRegister = register("name");

  function handleNameChange(e) {
    nameRegister.onChange(e);

    const nextSlug = toSlug(e.target.value);
    setValue("slug", nextSlug, {
      shouldValidate: Boolean(nextSlug),
      shouldDirty: true,
    });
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
      <Input
        label="Nama Kategori"
        required
        placeholder="Contoh: Elektronik"
        error={errors.name?.message}
        {...nameRegister}
        onChange={handleNameChange}
      />

      <Input
        label="Slug"
        readOnly
        tabIndex={-1}
        placeholder="otomatis-dari-nama"
        hint="Terbuat otomatis dari nama kategori."
        error={errors.slug?.message}
        {...register("slug")}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {initialValues?.id ? "Simpan Perubahan" : "Simpan Kategori"}
        </Button>
      </div>
    </form>
  );
}
