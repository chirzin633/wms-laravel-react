import { Link, useNavigate, useParams } from "react-router";
import { useWarehouse } from "../hooks";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "../../../components/ui/index";
import { getErrorMessage } from "../../../lib/api";
import { ArrowLeft, Boxes, ChevronRight, MapPin } from "lucide-react";

export default function WarehouseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data: warehouse,
    isLoading,
    isError,
    error,
    refetch,
  } = useWarehouse(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-48 rounded-[20px] bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  if (isError || !warehouse) {
    return (
      <EmptyState
        variant="error"
        title="Gudang tidak ditemukan"
        description={
          error ? getErrorMessage(error) : "Data gudang tidak tersedia."
        }
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate("/warehouses")}>
              Kembali ke Daftar
            </Button>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  return (
    <div>
      <Link
        to="/warehouses"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Gudang
      </Link>

      <PageHeader
        title={warehouse.name}
        description={warehouse.code ? `Kode: ${warehouse.code}` : undefined}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            Informasi Gudang
          </h3>
          <dl className="space-y-4">
            <div>
              <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
                Alamat
              </dt>
              <dd className="flex items-start gap-1.5 text-[13.5px] text-text-primary mt-1 leading-relaxed">
                {warehouse.address ? (
                  <>
                    <MapPin
                      className="w-4 h-4 mt-0.5 text-text-muted shrink-0"
                      strokeWidth={1.5}
                    />
                    {warehouse.address}
                  </>
                ) : (
                  <span className="text-text-muted">Belum diisi</span>
                )}
              </dd>
            </div>
            {warehouse.phone && (
              <div>
                <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
                  Telepon
                </dt>
                <dd className="text-[13.5px] text-text-primary mt-1">
                  {warehouse.phone}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        {/* Card aksi ke lokasi */}
        <Card className="flex flex-col justify-between bg-brand! text-white border-brand">
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/10 text-accent flex items-center justify-center mb-3">
              <Boxes className="w-4.5 h-4.5" strokeWidth={1.5} />
            </div>
            <h3 className="text-[15px] font-semibold">Lokasi Rak</h3>
            <p className="text-[12.5px] text-white/70 mt-1 leading-relaxed">
              Kelola rak penyimpanan di gudang ini.
            </p>
          </div>
          <Link
            to={`/warehouses/${warehouse.id}/locations`}
            className="mt-4 inline-flex items-center justify-between gap-2 h-10 px-4 rounded-full bg-accent text-brand text-[12.5px] font-semibold hover:bg-accent/90 transition-colors"
          >
            <span>Lihat Lokasi</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </Card>
      </div>
    </div>
  );
}
