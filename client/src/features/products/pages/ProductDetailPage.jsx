import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../../../hooks/useAuth";
import {
  useDeleteProduct,
  useProduct,
  useProductQr,
  useProductStockSummary,
  useUpdateProduct,
} from "../hooks";
import { useCategories } from "../../categories/hooks";
import { useState } from "react";
import { confirmDelete, showError, showSuccess } from "../../../lib/alert";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Table,
} from "../../../components/ui";
import { getErrorMessage } from "../../../lib/api";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import ProductQr from "../components/ProductQr";
import ProductFormModal from "../components/ProductFormModal";
import ProductForm from "../components/ProductForm";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canWriteMaster } = useAuth();

  const { data: product, isLoading, error, isError, refetch } = useProduct(id);
  const { data: qrData } = useProductQr(id);
  const { data: summary, isLoading: summaryLoading } =
    useProductStockSummary(id);

  const { data: categoriesData } = useCategories({ per_page: 100 });
  const categories = categoriesData?.items ?? [];

  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(values) {
    try {
      await updateMutation.mutateAsync({ id, payload: values });
      await showSuccess("Produk berhasil diperbarui.");
      setModalOpen(false);
    } catch (error) {
      if (!error.response?.data?.errors) {
        await showError(getErrorMessage(error));
      }
      throw error;
    }
  }

  async function handleDelete() {
    const confirmed = await confirmDelete({
      title: `Hapus produk "${product.name}"?`,
      text: "Produk yang masih punya stok tidak bisa dihapus.",
    });
    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(id);
      await showSuccess("Produk berhasil dihapus.");
      navigate("/products");
    } catch (err) {
      await showError(getErrorMessage(err));
    }
  }

  // Loading awal
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-surface-subtle animate-pulse" />
        <div className="h-64 rounded-2xl bg-surface-subtle animate-pulse" />
      </div>
    );
  }

  // Error / not found
  if (isError || !product) {
    return (
      <EmptyState
        variant="error"
        title="Produk tidak ditemukan"
        description={
          error ? getErrorMessage(error) : "Data produk tidak tersedia."
        }
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate("/products")}>
              Kembali ke Daftar
            </Button>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        }
      />
    );
  }

  const stockColumns = [
    {
      key: "location_code",
      header: "Lokasi",
      render: (row) => (
        <span className="font-semibold text-text-primary">
          {row.location?.code ?? row.location_code ?? "-"}
        </span>
      ),
    },

    {
      key: "zone",
      header: "Zona",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">
          {row.location?.zone ?? "-"}
        </span>
      ),
    },

    {
      key: "quantity",
      header: "Stok",
      render: (row) => (
        <span className="text-[13px] tabular-nums font-semibold text-text-primary">
          {row.quantity ?? 0}
        </span>
      ),
    },

    {
      key: "reserved_quantity",
      header: "Direservasi",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.reserved_quantity ?? 0}
        </span>
      ),
    },

    {
      key: "available_quantity",
      header: "Tersedia",
      render: (row) => (
        <span className="text-[13px] tabular-nums font-semibold text-positive">
          {row.available_quantity ?? row.quantity - row.reserved_quantity ?? 0}
        </span>
      ),
    },
  ];

  const stockLocations = summary?.locations ?? [];

  return (
    <div>
      {/* Back link */}
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke Produk
      </Link>

      <PageHeader
        title={product.name}
        description={`SKU: ${product.sku}`}
        actions={
          canWriteMaster ? (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                leftIcon={<Pencil className="w-3.5 h-3.5" />}
                onClick={() => setModalOpen(true)}
              >
                Edit
              </Button>
              <Button
                variant="danger"
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
              >
                Hapus
              </Button>
            </div>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Info produk */}
        <Card className="lg:col-span-2">
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            Informasi Produk
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem label="Kategori" value={product.category?.name ?? "-"} />
            <InfoItem label="Satuan" value={product.unit} />
            <InfoItem label="Barcode" value={product.barcode || "-"} />
            <InfoItem label="Stok Minimum" value={String(product.min_stock)} />
            <InfoItem
              label="Status"
              value={
                <Badge status={product.is_active ? "active" : "inactive"} />
              }
            />
          </dl>
        </Card>

        {/* QR */}
        <Card>
          <h3 className="text-[16px] font-semibold text-text-primary mb-4">
            QR Code
          </h3>
          <div className="flex justify-center">
            <ProductQr value={qrData?.qr_content} size={180} />
          </div>
          <p className="text-[11.5px] text-text-muted text-center mt-3">
            Scan untuk identifikasi cepat di gudang.
          </p>
        </Card>
      </div>

      {/* Ringkasan stok */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[16px] font-semibold text-text-primary">
              Ringkasan Stok per Lokasi
            </h3>
            <p className="text-[12px] text-text-secondary mt-0.5">
              Tersedia = Stok − Direservasi
            </p>
          </div>
          {summary && (
            <div className="text-right">
              <p className="text-[11px] text-text-muted">Total Tersedia</p>
              <p className="text-[20px] font-bold text-text-primary tabular-nums">
                {summary.total_available ?? summary.total_quantity ?? 0}
              </p>
            </div>
          )}
        </div>

        <Table
          columns={stockColumns}
          data={stockLocations}
          isLoading={summaryLoading}
          emptyTitle="Belum ada stok"
          emptyDescription="Produk ini belum memiliki stok di lokasi mana pun."
        />
      </Card>

      {/* Modal edit */}
      <ProductFormModal
        open={modalOpen}
        title="Edit Produk"
        onClose={() => setModalOpen(false)}
      >
        <ProductForm
          key={product.id}
          initialValues={product}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isSaving={updateMutation.isPending}
        />
      </ProductFormModal>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <dt className="text-[11.5px] font-medium text-text-muted uppercase tracking-wider">
        {label}
      </dt>
      <dd className="text-[13.5px] text-text-primary mt-1">{value ?? "-"}</dd>
    </div>
  );
}
