import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, "Nama kategori tidak boleh kosong.")
    .max(100, "Nama kategori maksimal 100 karakter"),

  slug: z
    .string()
    .max(100, "Slug maksimal 100 karakter.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).",
    )
    .optional()
    .or(z.literal("")),
});

export const categoryDefaultValues = {
  name: "",
  slug: "",
};
