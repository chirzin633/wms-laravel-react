import { z } from "zod";

const schema = {
  name: z
    .string()
    .min(1, "Nama customer wajib diisi.")
    .max(150, "Nama customer maksimal 150 karakter."),

  phone: z
    .string()
    .max(30, "Nomor telepon maksimal 30 karakter.")
    .optional()
    .or(z.literal("")),

  email: z
    .string()
    .email("Format email tidak valid.")
    .max(150, "Email maksimal 150 karakter.")
    .optional()
    .or(z.literal("")),

  address: z
    .string()
    .max(500, "Alamat maksimal 500 karakter.")
    .optional()
    .or(z.literal("")),
};

export const customerSchema = z.object(schema);

export const customerDefaultValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
};
