import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./../../../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { useCategories } from "./../../categories/hooks";
import { confirmDelete, showError, showSuccess } from "./../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import { Pencil, Plus, RotateCw, Search, Trash2 } from "lucide-react";
import ProductFormModal from "../components/ProductFormModal";
import ProductForm from "../components/ProductForm";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";

export default function ProductListPage() {
  const { canWriteMaster } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const categoryId = searchParams.get("category_id") ?? "";
  const isActive = searchParams.get("is_active") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const [debouncedSearch] = useDebounce(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch === search) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (debouncedSearch) next.set("search", debouncedSearch);
      else next.delete("search");
      next.set("page", "1");
      return next;
    });
  }, [debouncedSearch, search, setSearchParams]);

  const { data, isLoading, isError, error, refetch, isFetching } = useProducts({
    page,
    per_page: DEFAULT_PER_PAGE,
    search: search || undefined,
    category_id: categoryId || undefined,
    is_active: isActive === "" ? undefined : isActive === "true",
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const { data: categoriesData } = useCategories({ per_page: 100 });
  const categories = categoriesData?.items ?? [];

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const [modal, setModal] = useState({ open: false, editing: null });

  function openCreate() {
    setModal({ open: true, editing: null });
  }
  function openEdit(product) {
    setModal({ open: true, editing: product });
  }
  function closeModal() {
    setModal({ open: false, editing: null });
  }

  async function handleSubmit(values) {
    try {
      if (modal.editing?.id) {
        await updateMutation.mutateAsync({
          id: modal.editing.id,
          payload: values,
        });
        await showSuccess("Produk berhasil diperbarui.");
      } else {
        await createMutation.mutateAsync(values);
        await showSuccess("Produk berhasil ditambahkan.");
      }
      closeModal();
    } catch (err) {
      if (!err.response?.data?.errors) {
        await showError(getErrorMessage(err));
      }
      throw err;
    }
  }

  async function handleDelete(product) {
    const confirmed = await confirmDelete({
      title: `Hapus produk "${product.name}"?`,
      text: "Produk yang masih punya stok tidak bisa dihapus.",
    });
    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(product.id);
      await showSuccess("Produk berhasil dihapus.");
    } catch (err) {
      await showError(getErrorMessage(err));
    }
  }

  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.set("page", "1");
      return next;
    });
  }

  const columns = [
    {
      key: "name",
      header: "Produk",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/products/${row.id}`)}
          className="text-left group"
        >
          <p className="font-semibold text-text-primary group-hover:text-brand transition-colors">
            {row.name}
          </p>
          <p className="text-[11.5px] text-text-muted mt-0.5">SKU: {row.sku}</p>
        </button>
      ),
    },

    {
      key: "category",
      header: "Kategori",
      render: (row) =>
        row.category?.name ? (
          <span className="text-[13px] text-text-secondary">
            {row.category.name}
          </span>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },

    {
      key: "unit",
      header: "Satuan",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">{row.unit}</span>
      ),
    },

    {
      key: "min_stock",
      header: "Stok Min.",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-primary">
          {row.min_stock}
        </span>
      ),
    },

    {
      key: "is_active",
      header: "Status",
      render: (row) => <Badge status={row.is_active ? "active" : "inactive"} />,
    },

    {
      key: "actions",
      header: "",
      className: "text-right w-1",
      render: (row) =>
        canWriteMaster ? (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => openEdit(row)}
              className="w-8 h-8 rounded-full hover:bg-surface-subtle flex items-center justify-center text-text-secondary hover:text-brand transition-colors"
              aria-label="Edit"
            >
              <Pencil className="w-3.75 h-3.75" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => handleDelete(row)}
              disabled={deleteMutation.isPending}
              className="w-8 h-8 rounded-full hover:bg-negative/10 flex items-center justify-center text-text-secondary hover:text-negative transition-colors disabled:opacity-50"
              aria-label="Hapus"
            >
              <Trash2 className="w-3.75 h-3.75" strokeWidth={1.5} />
            </button>
          </div>
        ) : null,
    },
  ];

  const addButton = canWriteMaster ? (
    <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
      Tambah Produk
    </Button>
  ) : null;

  const hasFilter = search || categoryId || isActive;

  return (
    <div>
      <PageHeader
        title="Produk"
        description="Kelola katalog produk dan konfigurasi stok minimum."
        actions={addButton}
      />

      {/* Filter bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari nama produk atau SKU..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          <Select
            value={categoryId}
            onChange={(e) => setFilter("category_id", e.target.value)}
            className="min-w-40"
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>

          <Select
            value={isActive}
            onChange={(e) => setFilter("is_active", e.target.value)}
            className="min-w-40"
          >
            <option value="">Semua status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </Select>

          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["products"] })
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

          {hasFilter && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearchInput("");
                setSearchParams({ page: "1" });
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <Table
        columns={columns}
        data={items}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={hasFilter ? "Produk tidak ditemukan" : "Belum ada produk"}
        emptyDescription={
          hasFilter
            ? "Coba ubah kata kunci atau filter."
            : "Tambahkan produk pertama untuk mulai mencatat inventaris."
        }
        emptyAction={
          !hasFilter && canWriteMaster ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={openCreate}
            >
              Tambah Produk
            </Button>
          ) : null
        }
      />

      <Pagination
        meta={meta}
        onPageChange={(p) => {
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(p));
            return next;
          });
        }}
      />

      <ProductFormModal
        open={modal.open}
        title={modal.editing ? "Edit Produk" : "Tambah Produk"}
        onClose={closeModal}
      >
        <ProductForm
          key={modal.editing?.id ?? "new"}
          initialValues={modal.editing ?? undefined}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending || updateMutation.isPending}
        />
      </ProductFormModal>
    </div>
  );
}
