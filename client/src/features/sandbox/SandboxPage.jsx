// Halaman uji komponen — hapus setelah modul Kategori selesai
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Button,
  Input,
  Select,
  Textarea,
  Badge,
  Card,
  PageHeader,
  EmptyState,
  Pagination,
  Table,
  ChartCard,
} from "../../components/ui/index";

export default function SandboxPage() {
  const [page, setPage] = useState(1);
  const fakeMeta = {
    current_page: page,
    last_page: 5,
    per_page: 15,
    total: 63,
  };
  const fakeData = [
    { id: 1, name: "Elektronik", slug: "elektronik", status: "active" },
    { id: 2, name: "Perabot", slug: "perabot", status: "inactive" },
  ];
  const columns = [
    { key: "name", header: "Nama" },
    {
      key: "slug",
      header: "Slug",
      render: (r) => (
        <code className="text-[12px] text-text-secondary">{r.slug}</code>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: "action",
      header: "",
      render: () => (
        <Button size="sm" variant="ghost">
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Sandbox Komponen"
        description="Uji semua komponen generik sebelum dipakai di modul."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />}>Tambah</Button>
        }
      />

      <Card>
        <h2 className="text-[16px] font-semibold mb-4">Form Inputs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Nama" placeholder="Masukkan nama" />
          <Input
            label="Email"
            placeholder="email@contoh.com"
            error="Format email tidak valid."
          />
          <Select label="Kategori" required>
            <option value="">Pilih kategori</option>
            <option>Elektronik</option>
          </Select>
          <Textarea label="Catatan" rows={2} />
        </div>
        <div className="flex gap-2 mt-4">
          <Button variant="primary">Simpan</Button>
          <Button variant="secondary">Batal</Button>
          <Button variant="danger">Hapus</Button>
          <Button variant="ghost">Lainnya</Button>
          <Button isLoading>Memproses</Button>
        </div>
      </Card>

      <Card>
        <h2 className="text-[16px] font-semibold mb-4">Badges</h2>
        <div className="flex flex-wrap gap-2">
          {[
            "draft",
            "approved",
            "partial_received",
            "fully_received",
            "confirmed",
            "picking",
            "shipped",
            "done",
            "in",
            "out",
            "active",
            "inactive",
          ].map((s) => (
            <Badge key={s} status={s} />
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-[16px] font-semibold mb-4">Table + Pagination</h2>
        <Table columns={columns} data={fakeData} />
        <Pagination meta={fakeMeta} onPageChange={setPage} />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title="Grafik Contoh" isEmpty />
        <ChartCard title="Grafik Loading" isLoading />
      </div>

      <Card>
        <EmptyState
          title="Belum ada kategori"
          description="Tambahkan kategori pertama untuk mulai mengorganisir produk."
          action={<Button>Tambah Kategori</Button>}
        />
      </Card>
    </div>
  );
}
