import { useFieldArray } from "react-hook-form";
import { Button, Input, Select } from "../../../components/ui/index";
import { Plus, Trash2 } from "lucide-react";
import { formatRupiah } from "../../../lib/format";

export default function PurchaseOrderItemsFields(props) {
  const { control, register, watch, errors, products = [] } = props;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchedItems = watch("items") ?? [];

  // hitung subtotal per baris & grand total untuk tampilan
  const total = watchedItems.reduce((sum, item) => {
    const qty = Number(item?.quantity_ordered) || 0;
    const price = Number(item?.unit_price) || 0;
    return sum + qty * price;
  }, 0);

  function handleAddRow() {
    append({ product_id: "", quantity_ordered: 1, unit_price: 0 });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[13.5px] font-semibold text-text-primary">
          Item Produk
        </h3>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={handleAddRow}
        >
          Tambah Baris
        </Button>
      </div>

      {fields.length === 0 && (
        <p className="text-[12.5px] text-text-muted italic py-3 text-center">
          Belum ada item. Klik "Tambah Baris" untuk mulai.
        </p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => {
          const rowErrors = errors?.items?.[index];
          const item = watchedItems[index] ?? {};
          const subtotal =
            (Number(item.quantity_ordered) || 0) *
            (Number(item.unit_price) || 0);

          return (
            <div
              key={field.id}
              className="rounded-xl border border-border-subtle bg-surface-subtle/40 p-3.5"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[11.5px] font-semibold text-text-muted">
                  Baris {index + 1}
                </span>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="w-7 h-7 rounded-full hover:bg-negative/10 flex items-center justify-center text-text-muted hover:text-negative transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-6">
                  <Select
                    error={rowErrors?.product_id?.message}
                    {...register(`items.${index}.product_id`)}
                  >
                    <option value="">Pilih produk</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.sku} — {product.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="sm:col-span-2">
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Qty"
                    error={rowErrors?.quantity_ordered?.message}
                    {...register(`items.${index}.quantity_ordered`)}
                  />
                </div>

                <div className="sm:col-span-4">
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Harga satuan"
                    error={rowErrors?.unit_price?.message}
                    {...register(`items.${index}.unit_price`)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-border-subtle/60">
                <span className="text-[11.5px] text-text-muted">Subtotal</span>
                <span className="text-[12.5px] font-semibold text-text-primary tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {fields.length > 0 && (
        <div className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-brand/5 border border-brand/20">
          <span className="text-[12.5px] font-semibold text-text-primary">
            Total
          </span>
          <span className="text-[15px] font-bold text-brand tabular-nums">
            {formatRupiah(total)}
          </span>
        </div>
      )}

      {errors?.items?.message && (
        <p className="text-[11.5px] text-negative font-medium">
          {errors.items.message}
        </p>
      )}
    </div>
  );
}
