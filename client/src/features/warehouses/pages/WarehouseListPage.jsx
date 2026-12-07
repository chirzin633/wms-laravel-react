import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useWarehouses } from "../hooks";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "../../../components/ui/index";
import { ChevronRight, MapPin, RotateCw, WarehouseIcon } from "lucide-react";
import { getErrorMessage } from "../../../lib/api";

export default function WarehouseListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch, isFetching } =
    useWarehouses();

  const items = Array.isArray(data) ? data : (data?.items ?? []);

  return (
    <div>
      <PageHeader
        title="Gudang"
        description="Daftar gudang yang tersedia. Data gudang bersifat baca saja."
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["warehouses"] })
            }
            disabled={isFetching}
            leftIcon={
              <RotateCw
                className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
            }
          >
            Refresh
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-[20px] bg-surface-subtle animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          variant="error"
          title="Gagal memuat gudang"
          description={getErrorMessage(error)}
          action={<Button onClick={() => refetch()}>Coba Lagi</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada gudang"
          description="Data gudang belum tersedia. Hubungi administrator backend."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => navigate(`/warehouses/${w.id}`)}
              className="text-left group"
            >
              <Card className="hover:border-brand/30 hover:shadow-[0_8px_30px_rgba(22,62,77,0.06)] transition-all h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <WarehouseIcon className="w-4.5 h-4.5" strokeWidth={1.5} />
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors mt-1"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="text-[15px] font-semibold text-text-primary group-hover:text-brand transition-colors">
                  {w.name}
                </h3>
                {w.code && (
                  <p className="text-[11.5px] text-text-muted mt-0.5">
                    Kode: {w.code}
                  </p>
                )}
                {w.address && (
                  <p className="flex items-start gap-1.5 text-[12px] text-text-secondary mt-2 leading-relaxed line-clamp-2">
                    <MapPin
                      className="w-3.5 h-3.5 mt-0.5 shrink-0"
                      strokeWidth={1.5}
                    />
                    {w.address}
                  </p>
                )}
                {w.locations_count != null && (
                  <p className="text-[11.5px] text-text-muted mt-3 pt-3 border-t border-border-subtle">
                    {w.locations_count} lokasi rak
                  </p>
                )}
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
