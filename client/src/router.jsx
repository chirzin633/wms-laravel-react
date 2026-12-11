import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LoginPage from "./features/auth/pages/LoginPage";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import ProductListPage from "./features/products/pages/ProductListPage";
import RoleGuard from "./components/layout/RoleGuard";
import PickingPage from "./features/picking/pages/PickingPage";
import NotFoundPage from "./features/not-found/pages/NotFoundPage";
import { ROLES } from "./lib/constants";
import SandboxPage from "./features/sandbox/SandboxPage";
import CategoryListPage from "./features/categories/pages/CategoryListPage";
import SupplierListPage from "./features/suppliers/pages/SupplierListPage";
import CustomerListPage from "./features/customers/pages/CustomerListPage";
import ProductDetailPage from "./features/products/pages/ProductDetailPage";
import WarehouseListPage from "./features/warehouses/pages/WarehouseListPage";
import WarehouseDetailPage from "./features/warehouses/pages/WarehouseDetailPage";
import LocationListPage from "./features/locations/pages/LocationListPage";
import StockListPage from "./features/stocks/pages/StockListPage";
import StockSummaryPage from "./features/stocks/pages/StockSummaryPage";
import StockMovementListPage from "./features/stockMovements/pages/StockMovementListPage";
import PurchaseOrderListPage from "./features/purchaseOrders/pages/PurchaseOrderListPage";
import PurchaseOrderDetailPage from "./features/purchaseOrders/pages/PurchaseOrderDetailPage";
import GoodsReceiptListPage from "./features/goodsReceipt/pages/GoodsReceiptListPage";
import SalesOrderListPage from "./features/salesOrders/pages/SalesOrderListPage";
import SalesOrderDetailPage from "./features/salesOrders/pages/SalesOrderDetailPage";
import ShipmentListPage from "./features/shipments/pages/ShipmentListPage";
import ShipmentDetailPage from "./features/shipments/pages/ShipmentDetailPage";

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <AppLayout />
    </ProtectedRoute>
  );
}

export const router = createBrowserRouter([
  // Halaman publik
  { path: "/login", element: <LoginPage /> },

  // Halaman butuh login
  {
    path: "/",
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },

      { path: "dashboard", element: <DashboardPage /> },
      { path: "categories", element: <CategoryListPage /> },
      { path: "products", element: <ProductListPage /> },
      { path: "products/:id", element: <ProductDetailPage /> },
      { path: "suppliers", element: <SupplierListPage /> },
      { path: "customers", element: <CustomerListPage /> },
      { path: "warehouses", element: <WarehouseListPage /> },
      { path: "warehouses/:id", element: <WarehouseDetailPage /> },
      {
        path: "warehouses/:warehouseId/locations",
        element: <LocationListPage />,
      },
      { path: "stocks", element: <StockListPage /> },
      { path: "stocks/:productId", element: <StockSummaryPage /> },
      { path: "stock-movements", element: <StockMovementListPage /> },
      { path: "purchase-orders", element: <PurchaseOrderListPage /> },
      { path: "purchase-orders/:id", element: <PurchaseOrderDetailPage /> },
      { path: "goods-receipts", element: <GoodsReceiptListPage /> },
      { path: "sales-orders", element: <SalesOrderListPage /> },
      { path: "sales-orders/:id", element: <SalesOrderDetailPage /> },
      { path: "shipments", element: <ShipmentListPage /> },
      { path: "shipments/:id", element: <ShipmentDetailPage /> },

      {
        path: "profile",
        element: (
          <div className="text-text-secondary">Profil (coming soon)</div>
        ),
      },

      // Guard role
      {
        path: "sales-orders/:salesOrderId/picking",
        element: (
          <RoleGuard allowedRoles={[ROLES.STAFF, ROLES.ADMIN]}>
            <PickingPage />
          </RoleGuard>
        ),
      },

      // Sandbox
      { path: "sandbox", element: <SandboxPage /> },
    ],
  },

  // fallback 404
  { path: "*", element: <NotFoundPage /> },
]);
