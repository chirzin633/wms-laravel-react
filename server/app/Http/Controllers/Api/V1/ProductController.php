<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $products = Product::query()
            ->with('category')
            ->search($request->query('search'))
            ->when($request->filled('category_id'), fn($q) => $q->where('category_id', $request->query('category_id')))
            ->when($request->has('is_active'), fn($q) => $q->where('is_active', $request->boolean('is_active')))
            ->orderBy('name')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar produk berhasil diambil.',
            'data' => ProductResource::collection($products),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page'    => $products->lastPage(),
                'per_page'     => $products->perPage(),
                'total'        => $products->total(),
            ],
        ]);
    }

    public function store(StoreProductRequest $request)
    {
        $validated = $request->validated();

        // generate QR code content dari SKU sebelum create
        $validated['qr_code'] = $validated['sku'];

        $product = Product::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil dibuat.',
            'data' => new ProductResource($product->load('category'))
        ], 201);
    }

    public function show(Product $product)
    {
        $product->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Detail produk berhasil diambil.',
            'data' => new ProductResource($product)
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product)
    {
        $validated = $request->validated();

        if (array_key_exists('is_active', $validated) && $validated['is_active'] === false && $product->stocks()->where('quantity', '>', 0)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Produk tidak dapat dinonaktifkan karena masih memiliki stok.'
            ], 422);
        }

        // jika SKU diubah, update juga QR code
        if (isset($validated['sku']) && $validated['sku'] !== $product->sku) {
            $validated['qr_code'] = $validated['sku'];
        }

        $product->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil diperbaharui.',
            'data' => new ProductResource($product->load('category'))
        ]);
    }

    public function destroy(Product $product)
    {
        if ($product->stocks()->where('quantity', '>', 0)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Produk tidak dapat dihapus karena masih memiliki stok.',
            ], 422);
        }

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    public function lookup(Request $request)
    {
        $request->validate([
            'sku' => ['required', 'string', 'max:100']
        ]);

        $term = $request->query('sku');

        $product = Product::query()
            ->with('category')
            ->where(function ($q) use ($term) {
                $q->where('sku', 'ilike', $term)
                    ->orWhere('barcode', 'ilike', $term);
            })
            ->first();

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Produk tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil ditemukan.',
            'data' => new ProductResource($product)
        ]);
    }

    public function qr(Product $product)
    {
        return response()->json([
            'success' => true,
            'message' => 'QR code berhasil di-generate.',
            'data' => [
                'product_id' => $product->id,
                'sku' => $product->sku,
                'qr_content' => $product->generateQrCodeContent()
            ]
        ]);
    }
}
