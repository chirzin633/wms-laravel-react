import { z } from "zod";

const schema = {
  product_id: z.coerce
    .number({ error: "Produk wajib dipilih." })
    .int()
    .positive("Produk wajib dipilih."),
  location_id: z.coerce
    .number({ error: "Lokasi wajib dipilih." })
    .int()
    .positive("Lokasi wajib dipilih."),
  quantity: z
    .union([z.string().min(1, "Jumlah wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Jumlah wajib diisi." })
        .int("Jumlah harus bilangan bulat.")
        .refine((v) => v !== 0, { error: "Jumlah tidak boleh 0." }),
    ),
  reason: z
    .string()
    .min(1, "Alasan penyesuaian wajib diisi.")
    .max(500, "Alasan maksimal 500 karakter."),
};

export const stockAdjustmentSchema = z.object(schema);

export const stockAdjustmentDefaultValues = {
  product_id: "",
  location_id: "",
  quantity: "",
  reason: "",
};
