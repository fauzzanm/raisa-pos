import prisma from "@/lib/prisma";
import ClientProductList from "@/components/products/ClientProductList";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">Manajemen Produk</h1>
          <p className="mt-2 text-sm text-gray-400">
            Daftar lengkap inventaris barang Anda beserta informasi stok, harga, dan kategorinya.
          </p>
        </div>
      </div>

      <ClientProductList initialProducts={products} categories={categories} />
    </div>
  );
}
