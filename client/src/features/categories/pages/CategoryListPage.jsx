import { useSearchParams } from "react-router";
import { useAuth } from "../../../hooks/useAuth";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "../hooks";
import { confirmDelete, showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Table,
} from "../../../components/ui";
import { Pencil, Plus, RotateCw, Search, Trash2 } from "lucide-react";
import CategoryFormModal from "../components/CategoryFormModal";
import CategoryForm from "../components/CategoryForm";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";

export default function CategoryListPage() {
  const { canWriteMaster } = useAuth();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const [debouncedSearch] = useDebounce(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch === search) {
      return;
    }

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (debouncedSearch) {
        next.set("search", debouncedSearch);
      } else {
        next.delete("search");
      }

      next.set("page", "1");
      return next;
    });
  }, [debouncedSearch, search, setSearchParams]);

  // data
  const { data, isLoading, isError, error, refetch, isFetching } =
    useCategories({
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
    });

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  // mutations
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // state modal
  const [modal, setModal] = useState({ open: false, editing: null });

  function openCreate() {
    setModal({ open: true, editing: null });
  }

  function openEdit(category) {
    setModal({ open: true, editing: category });
  }

  function closeModal() {
    setModal({ open: false, editing: null });
  }

  // submit create / edit
  async function handleSubmit(values) {
    try {
      if (modal.editing?.id) {
        await updateMutation.mutateAsync({
          id: modal.editing.id,
          payload: values,
        });

        await showSuccess("Kategori berhasil diperbaharui.");
      } else {
        await createMutation.mutateAsync(values);
        await showSuccess("Kategori berhasil ditambahkan.");
      }
      closeModal();
    } catch (error) {
      if (!error.response?.data?.errors) {
        await showError(getErrorMessage(error));
      }
      throw error;
    }
  }

  // delete
  async function handleDelete(category) {
    const confirmed = await confirmDelete({
      title: `Hapus kategori "${category.name}"?`,
      text: "Kategori yang masih dipakai produk tidak bisa dihapus.",
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(category.id);
      await showSuccess("Kategori berhasil dihapus.");
    } catch (error) {
      await showError(getErrorMessage(error));
    }
  }

  // kolom tabel
  const columns = [
    {
      key: "name",
      header: "Nama",
      render: (row) => (
        <span className="font-semibold text-text-primary">{row.name}</span>
      ),
    },
    {
      key: "slug",
      header: "Slug",
      render: (row) =>
        row.slug ? (
          <code className="text-[12px] text-text-secondary bg-surface-subtle px-2 py-0.5 rounded">
            {row.slug}
          </code>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },
    {
      key: "product_count",
      header: "Jumlah Produk",
      render: (row) =>
        row.product_count != null ? (
          <Badge status="active" label={`${row.product_count} produk`} />
        ) : (
          <span className="text-text-muted">-</span>
        ),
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

  // button tambah only admin
  const addButton = canWriteMaster ? (
    <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
      Tambah Kategori
    </Button>
  ) : null;

  return (
    <div>
      <PageHeader
        title="Kategori"
        description="Kelola kategori produk untuk mengorganisir inventaris."
        actions={addButton}
      />

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Cari nama kategori..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["categories"] })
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

          {(search || searchInput) && (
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

      {/* Tabel */}
      <Table
        columns={columns}
        data={items}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={search ? "Kategori tidak ditemukan" : "Belum ada kategori"}
        emptyDescription={
          search
            ? `Tidak ada kategori yang cocok dengan "${search}".`
            : "Tambahkan kategori pertama untuk mulai mengorganisir produk."
        }
        emptyAction={
          !search && canWriteMaster ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={openCreate}
            >
              Tambah Kategori
            </Button>
          ) : null
        }
      />

      {/* Pagination */}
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

      {/* Modal create / edit */}
      <CategoryFormModal
        open={modal.open}
        title={modal.editing ? "Edit Kategori" : "Tambah Kategori"}
        onClose={closeModal}
      >
        <CategoryForm
          key={modal.editing?.id ?? "new"}
          initialValues={modal.editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending || updateMutation.isPending}
        />
      </CategoryFormModal>
    </div>
  );
}
