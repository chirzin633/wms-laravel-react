import { useFieldArray } from "react-hook-form";
import { Button, Input, Select } from "../../../components/ui/index";
import { Plus, Trash2 } from "lucide-react";

export default function SalesOrderItemsFields(props) {
  const { control, register, errors, products = [] } = props;

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  function handleAddRow() {
    append({ product_id: "", quantity_ordered: 1 });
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
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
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

                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="Qty"
                  error={rowErrors?.quantity_ordered?.message}
                  {...register(`items.${index}.quantity_ordered`)}
                />
              </div>
            </div>
          );
        })}
      </div>

      {errors?.items?.message && (
        <p className="text-[11.5px] text-negative font-medium">
          {errors.items.message}
        </p>
      )}
    </div>
  );
}
