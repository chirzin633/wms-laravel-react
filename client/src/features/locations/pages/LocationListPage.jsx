import { Link, useParams, useSearchParams } from "react-router";
import { useAuth } from "./../../../hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { useWarehouse } from "../../warehouses/hooks";
import { DEFAULT_PER_PAGE } from "../../../lib/constants";
import { confirmDelete, showError, showSuccess } from "./../../../lib/alert";
import {
  useCreateLocation,
  useDeleteLocation,
  useLocations,
  useUpdateLocation,
} from "../hooks";
import { getErrorMessage } from "../../../lib/api";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
} from "../../../components/ui/index";
import {
  ArrowLeft,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Trash2,
} from "lucide-react";
import LocationFormModal from "../components/LocationFormModal";
import LocationForm from "../components/LocationForm";
import { LOCATION_TYPE_BADGE, LOCATION_TYPE_LABELS } from "./../schemas";

export default function LocationListPage() {
  const { warehouseId } = useParams();
  const { canWriteMaster } = useAuth();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const type = searchParams.get("type") ?? "";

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

  const { data: warehouse } = useWarehouse(warehouseId);

  const { data, isLoading, isError, error, refetch, isFetching } = useLocations(
    warehouseId,
    {
      page,
      per_page: DEFAULT_PER_PAGE,
      search: search || undefined,
      type: type || undefined,
    },
  );

  const items = data?.items ?? [];
  const meta = data?.meta ?? null;

  const createMutation = useCreateLocation(warehouseId);
  const updateMutation = useUpdateLocation(warehouseId);
  const deleteMutation = useDeleteLocation(warehouseId);

  const [modal, setModal] = useState({ open: false, editing: null });

  function openCreate() {
    setModal({ open: true, editing: null });
  }
  function openEdit(location) {
    setModal({ open: true, editing: location });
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
        await showSuccess("Lokasi berhasil diperbarui.");
      } else {
        await createMutation.mutateAsync(values);
        await showSuccess("Lokasi berhasil ditambahkan.");
      }
      closeModal();
    } catch (err) {
      if (!err.response?.data?.errors) {
        await showError(getErrorMessage(err));
      }
      throw err;
    }
  }

  async function handleDelete(location) {
    const confirmed = await confirmDelete({
      title: `Hapus lokasi "${location.code}"?`,
      text: "Lokasi yang masih punya stok tidak bisa dihapus.",
    });
    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(location.id);
      await showSuccess("Lokasi berhasil dihapus.");
    } catch (err) {
      await showError(getErrorMessage(err));
    }
  }

  function setTypeFilter(value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("type", value);
      else next.delete("type");
      next.set("page", "1");
      return next;
    });
  }

  const columns = [
    {
      key: "code",
      header: "Kode",
      render: (row) => (
        <span className="font-semibold text-text-primary font-mono text-[13px]">
          {row.code}
        </span>
      ),
    },

    {
      key: "zone",
      header: "Zona",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">
          {row.zone || "-"}
        </span>
      ),
    },

    {
      key: "rack",
      header: "Rak",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">
          {row.rack || "-"}
        </span>
      ),
    },

    {
      key: "bin",
      header: "Bin",
      render: (row) => (
        <span className="text-[13px] text-text-secondary">
          {row.bin || "-"}
        </span>
      ),
    },

    {
      key: "type",
      header: "Tipe",
      render: (row) => (
        <Badge
          status={LOCATION_TYPE_BADGE[row.type] ?? "draft"}
          label={LOCATION_TYPE_LABELS[row.type] ?? row.type}
        />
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
      Tambah Lokasi
    </Button>
  ) : null;

  const hasFilter = search || type;

  return (
    <div>
      <Link
        to={`/warehouses/${warehouseId}`}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary hover:text-brand mb-3"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Kembali ke {warehouse?.name ?? "Gudang"}
      </Link>

      <PageHeader
        title="Lokasi Rak"
        description={
          warehouse
            ? `Daftar lokasi di ${warehouse.name}.`
            : "Daftar lokasi rak."
        }
        actions={addButton}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            placeholder="Cari kode lokasi..."
            leftIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={type}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="min-w-40"
          >
            <option value="">Semua tipe</option>
            {Object.entries(LOCATION_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>

          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["warehouses", warehouseId, "locations"],
              })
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
        emptyTitle={hasFilter ? "Lokasi tidak ditemukan" : "Belum ada lokasi"}
        emptyDescription={
          hasFilter
            ? "Coba ubah kata kunci atau filter tipe."
            : "Tambahkan lokasi rak pertama untuk gudang ini."
        }
        emptyAction={
          !hasFilter && canWriteMaster ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={openCreate}
            >
              Tambah Lokasi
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

      <LocationFormModal
        open={modal.open}
        title={modal.editing ? "Edit Lokasi" : "Tambah Lokasi"}
        onClose={closeModal}
      >
        <LocationForm
          key={modal.editing?.id ?? "new"}
          initialValues={modal.editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isSaving={createMutation.isPending || updateMutation.isPending}
        />
      </LocationFormModal>
    </div>
  );
}
