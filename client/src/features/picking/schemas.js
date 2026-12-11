import { z } from "zod";

const schema = {
  sku: z.string().trim().min(1, "SKU wajib diisi."),
  location_code: z.string().trim().min(1, "Kode lokasi wajib diisi."),
  quantity_picked: z
    .union([z.string().min(1, "Jumlah wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Jumlah harus berupa angka." })
        .int("Jumlah harus bilangan bulat.")
        .min(1, "Jumlah minimal 1."),
    ),
};

export const pickingScanSchema = z.object(schema);

export const pickingScanDefaultValues = {
  sku: "",
  location_code: "",
  quantity_picked: 1,
};
