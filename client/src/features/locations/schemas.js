import { z } from "zod";

const LOCATION_TYPES = ["storage", "receiving", "quarantine"];

const schema = {
  code: z
    .string()
    .min(1, "Kode lokasi wajib diisi.")
    .max(50, "Kode lokasi maksimal 50 karakter."),
  zone: z
    .string()
    .max(20, "Zona maksimal 20 karakter.")
    .optional()
    .or(z.literal("")),
  rack: z
    .string()
    .max(20, "Rak maksimal 20 karakter.")
    .optional()
    .or(z.literal("")),
  bin: z
    .string()
    .max(20, "Bin maksimal 20 karakter.")
    .optional()
    .or(z.literal("")),
  type: z.enum(LOCATION_TYPES, { message: "Tipe lokasi wajib dipilih." }),
};

export const locationSchema = z.object(schema);

export const locationDefaultValues = {
  code: "",
  zone: "",
  rack: "",
  bin: "",
  type: "storage",
};

export const LOCATION_TYPE_LABELS = {
  storage: "Penyimpanan",
  receiving: "Penerimaan",
  quarantine: "Karantina",
};

export const LOCATION_TYPE_BADGE = {
  storage: "active", // Hijau (penyimpanan siap pakai)
  receiving: "draft", // Biru / Abu-abu (area penerimaan barang)
  quarantine: "cancelled", // Merah / Oranye (area karantina / ditahan)
};
