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
