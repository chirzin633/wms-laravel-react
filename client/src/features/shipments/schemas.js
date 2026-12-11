import { z } from "zod";

const schema = {
  sales_order_id: z.coerce
    .number({ error: "Sales Order wajib dipilih." })
    .int()
    .positive("Sales Order wajib dipilih."),
  courier: z
    .string()
    .trim()
    .min(1, "Kurir wajib diisi.")
    .max(100, "Nama kurir maksimal 100 karakter."),
  tracking_no: z
    .string()
    .trim()
    .min(1, "Nomor resi wajib diisi.")
    .max(100, "Nomor resi maksimal 100 karakter."),
  shipped_at: z.string().min(1, "Tanggal kirim wajib diisi."),
};

export const shipmentSchema = z.object(schema);

export const shipmentDefaultValues = {
  sales_order_id: "",
  courier: "",
  tracking_no: "",
  shipped_at: new Date().toISOString().slice(0, 10),
};
