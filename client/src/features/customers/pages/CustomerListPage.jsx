import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
} from "../hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { confirmDelete, showError, showSuccess } from "../../../lib/alert";
import { getErrorMessage } from "../../../lib/api";
import { Pencil, Plus, RotateCw, Search, Trash2 } from "lucide-react";
import {
  Button,
  Input,
  PageHeader,
  Pagination,
  Table,
} from "../../../components/ui";

import CustomerForm from "../components/CustomerForm";
import CustomerFormModal from "../components/CustomerFormModal";

export default function CustomerListPage() {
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

  const { data, isLoading, isError, error, refetch, isFetching } = useCustomers(
    {
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
    },
  );

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const deleteMutation = useDeleteCustomer();

  const [modal, setModal] = useState({ open: false, editing: null });

  function openCreate() {
    setModal({ open: true, editing: null });
  }

  function openEdit(customer) {
    setModal({ open: true, editing: customer });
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
        await showSuccess("Customer berhasil diperbaharui");
      } else {
        await createMutation.mutateAsync(values);
        await showSuccess("Customer berhasil ditambahkan.");
      }
      closeModal();
    } catch (error) {
      if (!error.response?.data?.errors) {
        await showError(getErrorMessage(error));
      }
      throw error;
    }
  }

  async function handleDelete(customer) {
    const confirmed = await confirmDelete({
      title: `Hapus customer "${customer.name}"?`,
      text: "Customer yang masih punya Sales Order tidak bisa dihapus.",
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(customer.id);
      await showSuccess("Customer berhasil dihapus.");
    } catch (error) {
      await showError(getErrorMessage(error));
    }
  }

  const columns = [
    {
      key: "name",
      header: "Nama",
      render: (row) => (
        <span className="font-semibold text-text-primary">{row.name}</span>
      ),
    },

    {
      key: "phone",
      header: "Telepon",
      render: (row) =>
        row.phone ? (
          <span className="text-[13px] text-text-secondary">{row.phone}</span>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },

    {
      key: "email",
      header: "Email",
      render: (row) =>
        row.email ? (
          <a
            href={`mailto:${row.email}`}
            className="text-[13px] text-brand hover:underline"
          >
            {row.email}
          </a>
        ) : (
          <span className="text-text-muted">-</span>
        ),
    },

    {
      key: "address",
      header: "Alamat",
      className: "max-w-[280px]",
      render: (row) =>
        row.address ? (
          <span className="text-[12.5px] text-text-secondary line-clamp-2">
            {row.address}
          </span>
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

  const addButton = canWriteMaster ? (
    <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
      Tambah Customer
    </Button>
  ) : null;

  return (
    <div>
      <PageHeader
        title="Customer"
        description="Kelola data customer untuk pesanan penjualan."
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari nama customer..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["customers"] })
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

      <Table
        columns={columns}
        data={items}
        isLoading={isLoading}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        onRetry={refetch}
        emptyTitle={search ? "Customer tidak ditemukan" : "Belum ada customer"}
        emptyDescription={
          search
            ? `Tidak ada customer yang cocok dengan "${search}".`
            : "Tambahkan customer pertama untuk mulai mencatat pengadaan."
        }
        emptyAction={
          !search && canWriteMaster ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={openCreate}
            >
              Tambah Customer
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

      <CustomerFormModal
        open={modal.open}
        title={modal.editing ? "Edit Customer" : "Tambah Customer"}
        onClose={closeModal}
      >
        <CustomerForm
          key={modal.editing?.id ?? "new"}
          initialValues={modal.editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending || updateMutation.isPending}
        />
      </CustomerFormModal>
    </div>
  );
}
