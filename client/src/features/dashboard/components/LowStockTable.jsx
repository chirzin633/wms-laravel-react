import { Link } from "react-router";
import { Badge, Table } from "../../../components/ui/index";

export default function LowStockTable(props) {
  const { items = [] } = props;
  const columns = [
    {
      key: "product",
      header: "Produk",
      render: (row) => {
        const product = row.product ?? row;
        return (
          <Link to={`/products/${product.id}`} className="group block">
            <p className="font-semibold text-text-primary text-[13px] group-hover:text-brand transition-colors">
              {product.name ?? "-"}
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">
              SKU: {product.sku ?? "-"}
            </p>
          </Link>
        );
      },
    },

    {
      key: "available_quantity",
      header: "Tersedia",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums font-bold text-negative">
          {row.quantity ?? 0}
        </span>
      ),
    },

    {
      key: "min_stock",
      header: "Min.",
      className: "text-right",
      render: (row) => (
        <span className="text-[13px] tabular-nums text-text-secondary">
          {row.min_stock ?? row.product?.min_stock ?? 0}
        </span>
      ),
    },

    {
      key: "status",
      header: "Status",
      render: (row) => {
        const available = row.available_quantity ?? 0;
        if (available <= 0) return <Badge status="inactive" label="Habis" />;
        return <Badge status="draft" label="Rendah" />;
      },
    },
  ];

  return (
    <Table
      columns={columns}
      data={items}
      rowKey={(row) => row.product_id ?? row.id}
      emptyTitle="Semua stok aman"
      emptyDescription="Tidak ada produk di bawah stok minimum."
    />
  );
}
