import {
  ArrowLeftRight,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  PackageCheck,
  ScanLine,
  Send,
  ShoppingCart,
  Tags,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";

export const DEFAULT_PER_PAGE = 15;

export const queryKeys = {
  profile: ["profile"],
  dashboard: (days) => ["dashboard", days],
  categories: (params) => ["categories", params],
  products: (params) => ["products", params],
  product: (id) => ["products", id],
  suppliers: (params) => ["suppliers", params],
  customers: (params) => ["customers", params],
  warehouses: ["warehouses"],
  locations: (warehouseId, params) => [
    "warehouses",
    warehouseId,
    "locations",
    params,
  ],
  stocks: (params) => ["stocks", params],
  stockSummary: (productId) => ["stocks", "summary", productId],
  stockMovements: (params) => ["stock-movements", params],
  purchaseOrders: (params) => ["purchase-orders", params],
  purchaseOrder: (id) => ["purchase-orders", id],
  goodsReceipts: (params) => ["goods-receipts", params],
  salesOrders: (params) => ["sales-orders", params],
  salesOrder: (id) => ["sales-orders", id],
  pickingList: (salesOrderId) => ["sales-orders", salesOrderId, "picking-list"],
  shipments: (params) => ["shipments", params],
  shipment: (id) => ["shipments", id],
};

// warna chart
export const chartColors = {
  brand: "#163a4a",
  accent: "#f3d059",
  positive: "#589e4a",
  negative: "#d15b56",
  track: "#eaece6",
  border: "#e3e6e0",
  muted: "#9aa3a7",
  categories: [
    "#aee2bc",
    "#f7e8b5",
    "#c8c0de",
    "#b6dadb",
    "#163a4a",
    "#f3d059",
  ],
};

export const ROLES = { ADMIN: "admin", STAFF: "staff", VIEWER: "viewer" };

export const SIDEBAR_MENU = [
  {
    section: "Overview",
    items: [
      {
        label: "Dashboard",
        to: "/dashboard",
        icon: LayoutDashboard,
        roles: [],
      },
    ],
  },

  {
    section: "Master Data",
    items: [
      { label: "Kategori", to: "/categories", icon: Tags, roles: [] },
      { label: "Produk", to: "/products", icon: Package, roles: [] },
      { label: "Supplier", to: "/suppliers", icon: Truck, roles: [] },
      { label: "Customer", to: "/customers", icon: Users, roles: [] },
      { label: "Gudang", to: "/warehouses", icon: Warehouse, roles: [] },
    ],
  },

  {
    section: "Inventori",
    items: [
      { label: "Stok", to: "/stocks", icon: Boxes, roles: [] },
      {
        label: "Riwayat Pergerakan",
        to: "/stock-movements",
        icon: ArrowLeftRight,
        roles: [],
      },
    ],
  },

  {
    section: "Inbound",
    items: [
      {
        label: "Purchase Order",
        to: "/purchase-orders",
        icon: ClipboardList,
        roles: [],
      },
      {
        label: "Goods Receipt",
        to: "/goods-receipts",
        icon: PackageCheck,
        roles: [],
      },
    ],
  },

  {
    section: "Outbound",
    items: [
      {
        label: "Sales Order",
        to: "/sales-orders",
        icon: ShoppingCart,
        roles: [],
      },
      {
        label: "Picking",
        to: "/sales-orders?status=confirmed",
        icon: ScanLine,
        roles: ["staff", "admin"],
      },
      { label: "Shipment", to: "/shipments", icon: Send, roles: [] },
    ],
  },
];
