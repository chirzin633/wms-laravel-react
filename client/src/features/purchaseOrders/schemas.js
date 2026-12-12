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
  unit_price: z
    .union([z.string().min(1, "Harga wajib diisi."), z.number()])
    .pipe(
      z.coerce
        .number({ error: "Harga harus berupa angka." })
        .int("Harga harus bilangan bulat (rupiah).")
        .min(0, "Harga tidak boleh negatif."),
    ),
};

const itemSchema = z.object(iSchema);

const poSchema = {
  supplier_id: z.coerce
    .number({ error: "Supplier wajib dipilih." })
    .int()
    .positive("Supplier wajib dipilih."),
  ordered_at: z.string().min(1, "Tanggal pesanan wajib diisi."),
  expected_at: z.string().optional().or(z.literal("")),
  notes: z
    .string()
    .max(500, "Catatan maksimal 500 karakter.")
    .optional()
    .or(z.literal("")),
  items: z.array(itemSchema).min(1, "Minimal 1 item produk."),
};

export const purchaseOrderSchema = z
  .object(poSchema)
  .superRefine((data, ctx) => {
    // expected_at tidak boleh sebelum ordered_at
    if (data.expected_at && data.expected_at < data.ordered_at.slice(0, 10)) {
      ctx.addIssue({
        path: ["expected_at"],
        code: "custom",
        message: "Tanggal perkiraan tiba tidak boleh sebelum tanggal pesanan.",
      });
    }

    // product_id harus unik dalam satu dokumen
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

export const purchaseOrderDefaultValues = {
  supplier_id: "",
  ordered_at: toLocalDateInput(),
  expected_at: "",
  notes: "",
  items: [{ product_id: "", quantity_ordered: 1, unit_price: 0 }],
};

function toLocalDateInput(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
