import { z } from "zod";

const iSchema = {
  product_id: z.coerce
    .number({ error: "Produk wajib dipilih." })
    .int()
    .positive("Produk wajib dipilih."),
  quantity_ordered: z
    .union([z.string().min(1, "Jumlah wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Jumlah harus berupa angka." })
        .int("Jumlah harus bilangan bulat.")
        .min(1, "Jumlah minimal 1."),
    ),
};

const itemSchema = z.object(iSchema);

export const salesOrderSchema = z
  .object({
    customer_id: z.coerce
      .number({ error: "Customer wajib dipilih." })
      .int()
      .positive("Customer wajib dipilih."),
    ordered_at: z.string().min(1, "Tanggal pesanan wajib diisi."),
    notes: z
      .string()
      .max(500, "Catatan maksimal 500 karakter.")
      .optional()
      .or(z.literal("")),
    items: z.array(itemSchema).min(1, "Minimal 1 item produk."),
  })
  .superRefine((data, ctx) => {
    const seen = new Set();
    data.items.forEach((item, idx) => {
      if (seen.has(item.product_id)) {
        ctx.addIssue({
          path: ["items", idx, "product_id"],
          code: "custom",
          message: "Produk ini sudah dipilih. Gunakan baris yang sudah ada.",
        });
      } else if (item.product_id) {
        seen.add(item.product_id);
      }
    });
  });

export const salesOrderDefaultValues = {
  customer_id: "",
  ordered_at: toLocalDateInput(),
  notes: "",
  items: [{ product_id: "", quantity_ordered: 1 }],
};

function toLocalDateInput(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
