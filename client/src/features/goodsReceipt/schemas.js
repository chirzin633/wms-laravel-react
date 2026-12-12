import { z } from "zod";

const iSchema = {
  product_id: z.coerce
    .number({ error: "Produk wajib dipilih." })
    .int()
    .positive("Produk wajib dipilih."),
  location_id: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v === "" || v == null ? null : Number(v))),
  quantity_received: z
    .union([z.string().min(1, "Jumlah wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Jumlah harus berupa angka." })
        .int("Jumlah harus bilangan bulat.")
        .min(0, "Jumlah tidak boleh negatif."),
    ),
};

const itemSchema = z.object(iSchema);
export function createGoodsReceiptSchema(remainingMap = {}) {
  return z
    .object({
      purchase_order_id: z.coerce
        .number({ error: "Purchase Order wajib dipilih." })
        .int()
        .positive("Purchase Order wajib dipilih."),
      received_at: z.string().min(1, "Tanggal terima wajib diisi."),
      notes: z
        .string()
        .max(500, "Catatan maksimal 500 karakter.")
        .optional()
        .or(z.literal("")),
      items: z.array(itemSchema).min(1, "Minimal 1 item."),
    })
    .superRefine((data, ctx) => {
      data.items.forEach((item, idx) => {
        const remaining = remainingMap[item.product_id];
        if (remaining != null && item.quantity_received > remaining) {
          ctx.addIssue({
            path: ["items", idx, "quantity_received"],
            code: "custom",
            message: `Jumlah melebihi sisa PO (${remaining}).`,
          });
        }

        if (
          item.quantity_received > 0 &&
          (!item.location_id || item.location_id <= 0)
        ) {
          ctx.addIssue({
            path: ["items", idx, "location_id"],
            code: "custom",
            message: "Lokasi wajib dipilih untuk item yang diterima.",
          });
        }
      });

      // Minimal satu item harus diterima > 0
      const totalReceived = data.items.reduce(
        (sum, item) => sum + (Number(item.quantity_received) || 0),
        0,
      );

      if (totalReceived <= 0) {
        ctx.addIssue({
          path: ["items"],
          code: "custom",
          message: "Minimal satu item harus diterima lebih dari 0.",
        });
      }
    });
}

export const goodsReceiptDefaultValues = {
  purchase_order_id: "",
  received_at: toLocalDateInput(),
  notes: "",
  items: [],
};

function toLocalDateInput(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
