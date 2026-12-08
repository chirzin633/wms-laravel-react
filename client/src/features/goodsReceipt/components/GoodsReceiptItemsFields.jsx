import { useEffect, useMemo } from "react";
import { Input, Select } from "../../../components/ui/index";
import { useStockSummary } from "../../stocks/hooks";

export default function GoodsReceiptItemsFields(props) {
  const {
    register,
    setValue,
    getValues,
    errors,
    items = [],
    locations = [],
  } = props;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border-subtle bg-surface-subtle/40 px-4 py-6 text-center">
        <p className="text-[12.5px] text-text-muted italic">
          Pilih Purchase Order terlebih dahulu untuk memuat item.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <GoodsReceiptItemRow
          key={item.product_id}
          item={item}
          index={index}
          register={register}
          setValue={setValue}
          getValues={getValues}
          rowErrors={errors?.items?.[index]}
          locations={locations}
        />
      ))}

      {errors?.items?.message && (
        <p className="text-[11.5px] text-negative font-medium">
          {errors.items.message}
        </p>
      )}
    </div>
  );
}

function GoodsReceiptItemRow({
  item,
  index,
  register,
  setValue,
  getValues,
  rowErrors,
  locations,
}) {
  const { data: summary } = useStockSummary(item.product_id);

  const existingLocations = useMemo(
    () =>
      (summary?.locations ?? []).filter(
        (loc) => (loc.quantity ?? 0) > 0 && loc.location?.code,
      ),
    [summary],
  );

  useEffect(() => {
    if (existingLocations.length !== 1) {
      return;
    }

    const existingLocId = String(existingLocations[0].location_id);
    const isSelectable = locations.some((l) => String(l.id) === existingLocId);
    const currentVal = getValues(`items.${index}.location_id`);

    if (isSelectable && !currentVal) {
      setValue(`items.${index}.location_id`, existingLocId, {
        shouldValidate: true,
      });
    }
  }, [existingLocations, locations, index, getValues, setValue]);

  const locationHint =
    existingLocations.length > 0
      ? `Tersimpan di: ${existingLocations
          .map((l) => `${l.location.code} (${l.quantity})`)
          .join(", ")}`
      : "Belum ada stok sebelumnya";

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-subtle/40 p-3.5">
      {/* Info produk & sisa PO */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-[13px] font-semibold text-text-primary">
            {item.product_name}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">
            SKU: {item.sku}
          </p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[10.5px] text-text-muted uppercase tracking-wider">
            Sisa PO
          </p>
          <p className="text-[13px] font-bold text-brand tabular-nums">
            {item.remaining}
          </p>
        </div>
      </div>

      <input type="hidden" {...register(`items.${index}.product_id`)} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Jumlah Diterima"
          type="text"
          inputMode="numeric"
          placeholder="0"
          error={rowErrors?.quantity_received?.message}
          {...register(`items.${index}.quantity_received`)}
        />

        <Select
          label="Lokasi Penyimpanan"
          required
          hint={locationHint}
          error={rowErrors?.location_id?.message}
          {...register(`items.${index}.location_id`)}
        >
          <option value="">Pilih lokasi</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.code} —{" "}
              {loc.type === "storage" ? "Penyimpanan" : "Penerimaan"}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
