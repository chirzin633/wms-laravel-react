import { z } from "zod";

const optionalString = (max, maxMsg) =>
  z
    .string()
    .max(max, maxMsg)
    .optional()
    .transform((val) => (val?.trim() ? val.trim() : null));

const schema = {
  name: z
    .string()
    .min(1, "Nama supplier wajib diisi.")
    .max(150, "Nama supplier maksimal 150 karakter."),
  phone: optionalString(30, "Nomor telepon maksimal 30 karakter."),
  email: z
    .union([
      z.literal(""),
      z
        .string()
        .email("Format email tidak valid.")
        .max(150, "Email maksimal 150 karakter."),
    ])
    .optional()
    .transform((val) => (val?.trim() ? val.trim() : null)),
  address: optionalString(500, "Alamat maksimal 500 karakter."),
};

export const supplierSchema = z.object(schema);

export const supplierDefaultValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
};
