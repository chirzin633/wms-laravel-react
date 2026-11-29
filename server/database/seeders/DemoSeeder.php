<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Location;
use App\Models\Product;
use App\Models\Stock;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //  USER
        $admin = User::create([
            'name' => 'Admin WMS',
            'email' => 'admin@mail.com',
            'password' => Hash::make('123123123'),
            'role' => 'admin',
        ]);

        $staff = User::create([
            'name' => 'Staff Gudang',
            'email' => 'staff@mail.com',
            'password' => Hash::make('123123123'),
            'role' => 'staff',
        ]);

        User::create([
            'name' => 'Viewer Demo',
            'email' => 'viewer@mail.com',
            'password' => Hash::make('123123123'),
            'role' => 'viewer',
        ]);

        // WAREHOUSE UTAMA
        $warehouse = Warehouse::create([
            'code' => 'WH-MAIN',
            'name' => 'Gudang Utama',
            'address' => 'Jl. Logistik No. 1, Cirebon',
        ]);

        // LOKASI RAK
        $locations = [];
        for ($i = 0; $i <= 5; $i++) {
            $locations[] = Location::create([
                'warehouse_id' => $warehouse->id,
                'code' => "A-R01-B0{$i}",
                'zone' => 'A',
                'rack' => 'R01',
                'bin' => "B0{$i}",
                'type' => 'storage',
            ]);
        }

        // KATEGORI
        $catElektronik = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        $catAtk = Category::create(['name' => 'ATK', 'slug' => 'atk']);
        $catSembako = Category::create(['name' => 'Sembako', 'slug' => 'sembako']);

        // SUPPLIER
        Supplier::create([
            'name' => 'PT Elektronik Jaya',
            'phone' => '021-5551234',
            'email' => 'sales@elektrojaya.co.id',
            'address' => 'Jl. Industri Blok A5, Tangerang'
        ]);

        Supplier::create([
            'name' => 'CV Sumber Pangan',
            'phone' => '021-5559876',
            'email' => 'order@sumberpangan.com',
            'address' => 'Jl. Pasar Baru No. 12, Jakarta Barat',
        ]);

        // CUSTOMER
        Customer::create([
            'name' => 'Toko Maju Bersama',
            'phone' => '0812-3456-7890',
            'email' => 'purchasing@majubersama.com',
            'address' => 'Jl. Raya Bogor Km. 25, Depok',
        ]);

        Customer::create([
            'name' => 'UD Sejahtera Abadi',
            'phone' => '0813-9876-5432',
            'email' => 'info@sejahteraabadi.co.id',
            'address' => 'Jl. Ahmad Yani No. 88, Bekasi',
        ]);

        // PRODUK
        $productData = [
            // elektronik
            ['sku' => 'PRD-001', 'name' => 'Kabel USB Type-C 1m', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 10],
            ['sku' => 'PRD-002', 'name' => 'Mouse Wireless Logitech', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 5],
            ['sku' => 'PRD-003', 'name' => 'Keyboard Mechanical', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 5],
            ['sku' => 'PRD-004', 'name' => 'Adapter Charger 20W', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 15],
            ['sku' => 'PRD-005', 'name' => 'Earphone Bluetooth TWS', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 8],
            ['sku' => 'PRD-006', 'name' => 'HDMI Cable 2m', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 10],
            ['sku' => 'PRD-007', 'name' => 'Power Bank 10000mAh', 'category' => $catElektronik, 'unit' => 'pcs', 'min_stock' => 5],

            // ATK
            ['sku' => 'PRD-008', 'name' => 'Buku Tulis 58 Lembar', 'category' => $catAtk, 'unit' => 'pcs', 'min_stock' => 50],
            ['sku' => 'PRD-009', 'name' => 'Pulpen Hitam Box of 12', 'category' => $catAtk, 'unit' => 'box', 'min_stock' => 20],
            ['sku' => 'PRD-010', 'name' => 'Kertas HVS A4 70gsm', 'category' => $catAtk, 'unit' => 'rim', 'min_stock' => 30],
            ['sku' => 'PRD-011', 'name' => 'Stapler No. 10', 'category' => $catAtk, 'unit' => 'pcs', 'min_stock' => 10],
            ['sku' => 'PRD-012', 'name' => 'Isolasi Bening 2 Inch', 'category' => $catAtk, 'unit' => 'roll', 'min_stock' => 25],
            ['sku' => 'PRD-013', 'name' => 'Spidol Whiteboard Hitam', 'category' => $catAtk, 'unit' => 'pcs', 'min_stock' => 15],
            ['sku' => 'PRD-014', 'name' => 'Map Folder Plastik', 'category' => $catAtk, 'unit' => 'pcs', 'min_stock' => 40],

            // Sembako
            ['sku' => 'PRD-015', 'name' => 'Beras Premium 5kg', 'category' => $catSembako, 'unit' => 'karung', 'min_stock' => 20],
            ['sku' => 'PRD-016', 'name' => 'Minyak Goreng 1L', 'category' => $catSembako, 'unit' => 'botol', 'min_stock' => 30],
            ['sku' => 'PRD-017', 'name' => 'Gula Pasir 1kg', 'category' => $catSembako, 'unit' => 'bungkus', 'min_stock' => 25],
            ['sku' => 'PRD-018', 'name' => 'Kopi Bubuk 250g', 'category' => $catSembako, 'unit' => 'bungkus', 'min_stock' => 15],
            ['sku' => 'PRD-019', 'name' => 'Teh Celup Isi 25', 'category' => $catSembako, 'unit' => 'box', 'min_stock' => 20],
            ['sku' => 'PRD-020', 'name' => 'Mie Instan Rasa Ayam', 'category' => $catSembako, 'unit' => 'dus', 'min_stock' => 10],
        ];

        $products = [];
        foreach ($productData as $data) {
            $product =  Product::create([
                'category_id' => $data['category']->id,
                'sku' => $data['sku'],
                'barcode' => null,
                'qr_code' => $data['sku'], // Generate QR content = SKU
                'name' => $data['name'],
                'unit' => $data['unit'],
                'min_stock' => $data['min_stock'],
                'is_active' => true,
            ]);
            $products[$data['sku']] = $product;
        }

        // STOK AWAL
        $initialStocks = [
            ['sku' => 'PRD-001', 'location_idx' => 0, 'quantity' => 50],
            ['sku' => 'PRD-002', 'location_idx' => 0, 'quantity' => 20],
            ['sku' => 'PRD-004', 'location_idx' => 1, 'quantity' => 30],
            ['sku' => 'PRD-005', 'location_idx' => 1, 'quantity' => 15],
            ['sku' => 'PRD-008', 'location_idx' => 2, 'quantity' => 100],
            ['sku' => 'PRD-010', 'location_idx' => 2, 'quantity' => 40],
            ['sku' => 'PRD-015', 'location_idx' => 3, 'quantity' => 25],
            ['sku' => 'PRD-016', 'location_idx' => 3, 'quantity' => 35],
            ['sku' => 'PRD-018', 'location_idx' => 4, 'quantity' => 20],
            ['sku' => 'PRD-020', 'location_idx' => 4, 'quantity' => 15],
        ];

        foreach ($initialStocks as $stockData) {
            Stock::create([
                'product_id' => $products[$stockData['sku']]->id,
                'warehouse_id' => $warehouse->id,
                'location_id' => $locations[$stockData['location_idx']]->id,
                'batch_no' => '',
                'expired_at' => null,
                'quantity' => $stockData['quantity'],
                'reserved_quantity' => 0,
            ]);
        }

        $this->command?->info('Demo seeder berhasil dijalankan!');
        $this->command?->table(
            ['Data', 'Jumlah'],
            [
                ['Users', User::count()],
                ['Warehouses', Warehouse::count()],
                ['Locations', Location::count()],
                ['Categories', Category::count()],
                ['Suppliers', Supplier::count()],
                ['Customers', Customer::count()],
                ['Products', Product::count()],
                ['Stocks', Stock::count()]
            ]
        );

        $this->command?->newLine();
        $this->command?->info('Kredensial Demo:');
        $this->command?->table(
            ['Role', 'Email', 'Password'],
            [
                ['Admin', 'admin@mail.com', '123123123'],
                ['Staff', 'staff@mail.com', '123123123'],
                ['Viewer', 'viewer@mail.com', '123123123'],
            ]
        );
    }
}
