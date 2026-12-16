# WMS

Warehouse Management System. A Laravel 12 REST API serves products, warehouses, locations, suppliers, customers, stock per location, stock movements, purchase orders, goods receipts, sales orders, picking lists, shipments, and a dashboard to a React admin panel for three roles: `admin`, `staff`, and `viewer`. Stock changes only through goods receipts, shipments, and admin stock adjustments, and every change is recorded in `StockMovement` as an audit trail.

## Screenshots

##### Login

![Login](https://github.com/user-attachments/assets/b14139c9-aa4d-460e-be49-dc6811585ba9)

##### Dashboard

![Dashboard](https://github.com/user-attachments/assets/f6da86ab-4fea-4203-9882-bb76544028cc)

##### Stock

![Stock](https://github.com/user-attachments/assets/46a8a055-ef0d-4717-a9d6-a669ea69b4ee)

##### Picking

![Picking](https://github.com/user-attachments/assets/aacaaf6b-bbad-409a-bed6-61859c0f0154)

## Key Features

- **Sanctum authentication** with login, logout, and current-user endpoints; Bearer tokens expire after 7 days, and login is limited to 5 attempts per minute per IP.
- **Role-based access control** for `admin`, `staff`, and `viewer`, enforced on the backend with role middleware; viewer is read-only, staff handles operational documents, admin manages master data, stock adjustment, and PO approval.
- **Master data** for categories, products, suppliers, customers, warehouses, and locations; products support SKU, barcode, QR content, minimum stock, active/inactive status, and soft deletes.
- **Stock per location** with `quantity`, `reserved_quantity`, and computed `available_quantity`; stock list supports filters for product, location, warehouse, category, low stock, and SKU/name search.
- **Stock adjustments** restricted to admin, requiring a reason, and rejecting results that go negative or below reserved quantity.
- **Stock movements audit trail** recording type `in`, `out`, `adjustment`, or `transfer`, quantity, source document reference, and creating user, with filters by product, type, user, and date range.
- **Purchase orders** with automatic codes, line items, totals, and `draft -> approved -> partial_received -> fully_received` status flow; approval is admin-only.
- **Goods receipts and one-step putaway** supporting partial receiving; items are placed into `storage` or `receiving` locations, stock increases, `in` movements are recorded, and PO received quantities update automatically.
- **Sales orders** with automatic codes and line items; confirming a SO validates available stock, reserves stock FIFO per location, and generates a picking list.
- **Picking lists** sorted by location code; picking validates product SKU, assigned location code, and quantity, supports partial picks, and updates picking list and SO status automatically.
- **Shipments** allowed only after picking is done; creating a shipment reduces physical and reserved stock, records `out` movements, and moves SO to `shipped`.
- **Product QR rendering** on the client from backend-provided QR content, plus product and location lookup endpoints for SKU/barcode and location code scans.
- **Dashboard** with KPI summary, inbound vs outbound chart, stock by category, low-stock products, and recent stock movements.
- **React admin panel** with protected routes, role-aware guards, axios API client with token interceptor, TanStack Query caching, form validation with zod, and responsive Tailwind CSS UI.
- **Consistent API responses** with pagination metadata, soft-deleted records hidden from queries, and validation plus business error handling.

## Tech Stack

| Layer    | Technology                             |
| -------- | -------------------------------------- |
| Frontend | React JS, TanStack Query, Tailwind CSS |
| Backend  | Laravel 12, Laravel Sanctum            |
| Database | PostgreSQL                             |

## Installation & Setup

### Backend

1. Install PHP dependencies:

   ```bash
   cd server
   composer install
   ```

2. Create the environment file and application key:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. Configure the database in `server/.env`. The default `.env.example` uses SQLite; this application requires PostgreSQL:

   ```env
   APP_URL=http://localhost:8000

   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=wms
   DB_USERNAME=postgres
   DB_PASSWORD=your-password
   ```

4. Create the database, run migrations, and seed the demo data:

   ```bash
   psql -U postgres -c "CREATE DATABASE wms;"
   php artisan migrate --seed
   ```

   The seeder creates 1 warehouse, 6 locations, 3 categories, 20 products, 2 suppliers, 2 customers, initial stock, and these development accounts:

   | Role   | Email             | Password    |
   | ------ | ----------------- | ----------- |
   | Admin  | `admin@mail.com`  | `123123123` |
   | Staff  | `staff@mail.com`  | `123123123` |
   | Viewer | `viewer@mail.com` | `123123123` |

   These are development credentials. Change all passwords before deploying.

5. Start the API:

   ```bash
   php artisan serve
   ```

   The API runs at `http://localhost:8000/api/v1`. All endpoints except `POST /api/v1/auth/login` require `Authorization: Bearer <token>` and `Accept: application/json`.

   There is no registration endpoint and no user management endpoint. Use a seeded account or create users directly in the database.

### Frontend

1. Install dependencies:

   ```bash
   cd client
   npm install
   ```

2. Point the frontend at the API in `client/.env`:

   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173`.

Run the backend and frontend in separate terminals. For a production build, run `npm run build` in `client`.
