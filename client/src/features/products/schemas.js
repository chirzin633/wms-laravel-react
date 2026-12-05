import { z } from "zod";

const schema = {
  category_id: z.coerce
    .number({ error: "Kategori wajib dipilih." })
    .int()
    .positive("Kategori wajib dipilih."),

  sku: z
    .string()
    .min(1, "SKU wajib diisi.")
    .max(50, "SKU maksimal 50 karakter."),

  barcode: z
    .string()
    .max(50, "Barcode maksimal 50 karakter.")
    .optional()
    .transform((val) => (val?.trim() ? val.trim() : null)),

  name: z
    .string()
    .min(1, "Nama produk wajib diisi.")
    .max(255, "Nama produk maksimal 255 karakter."),

  unit: z
    .string()
    .min(1, "Satuan wajib diisi.")
    .max(20, "Satuan maksimal 20 karakter."),

  min_stock: z
    .union([z.string().min(1, "Stok minimum wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Stok minimum harus berupa angka." })
        .min(0, "Stok minimum tidak boleh negatif.")
        .int("Stok minimum harus bilangan bulat."),
    ),

  is_active: z.boolean().default(true),
};

export const productSchema = z.object(schema);

export const productDefaultValues = {
  category_id: "",
  sku: "",
  barcode: "",
  name: "",
  unit: "pcs",
  min_stock: 0,
  is_active: true,
};
