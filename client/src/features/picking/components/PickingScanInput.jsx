import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { pickingScanDefaultValues, pickingScanSchema } from "../schemas";
import { Loader2, ScanLine } from "lucide-react";
import { Button, Input } from "../../../components/ui/index";

export default function PickingScanInput(props) {
  const { onScan, isValidating = false, disabled = false } = props;

  const [scanError, setScanError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pickingScanSchema),
    defaultValues: pickingScanDefaultValues,
  });

  async function handleValidSubmit(values) {
    setScanError("");

    try {
      const result = await onScan(values);
      if (result?.success) {
        reset({ ...pickingScanDefaultValues });
        setFocus("sku");
      } else {
        setScanError(result?.message ?? "Scan tidak valid.");
        setFocus("sku");
      }
    } catch (error) {
      setScanError(
        error?.message ?? "Terjadi kesalahan saat memvalidasi scan.",
      );
      setFocus("sku");
    }
  }

  return (
    <div className="rounded-2xl border border-brand/20 bg-brand/5 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-brand text-accent flex items-center justify-center">
          <ScanLine className="w-4 h-4" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-[13.5px] font-semibold text-text-primary">
            Scan Item
          </h3>
          <p className="text-[11.5px] text-text-secondary">
            Scan barcode SKU, kode lokasi, lalu isi jumlah.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(handleValidSubmit)}
        noValidate
        className="space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <div className="sm:col-span-5">
            <Input
              placeholder="SKU produk"
              autoFocus
              disabled={disabled}
              error={errors.sku?.message}
              {...register("sku")}
            />
          </div>

          <div className="sm:col-span-4">
            <Input
              placeholder="Kode lokasi (mis. A1-01)"
              disabled={disabled}
              error={errors.location_code?.message}
              {...register("location_code")}
            />
          </div>

          <div className="sm:col-span-2">
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Qty"
              disabled={disabled}
              error={errors.quantity_picked?.message}
              {...register("quantity_picked")}
            />
          </div>

          <div className="sm:col-span-1">
            <Button
              type="submit"
              className="w-full h-10"
              disabled={disabled || isValidating}
            >
              {isValidating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Pick"
              )}
            </Button>
          </div>
        </div>

        {scanError && (
          <div className="px-3.5 py-2.5 rounded-xl bg-negative/10 border border-negative/30 text-[12px] font-medium text-negative">
            {scanError}
          </div>
        )}
      </form>
    </div>
  );
}
