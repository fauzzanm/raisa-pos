import prisma from "@/lib/prisma";
import { Plus } from "lucide-react";
import ClientCategoryList from "@/components/categories/ClientCategoryList";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">Manajemen Kategori</h1>
          <p className="mt-2 text-sm text-gray-400">
            Daftar semua kategori produk dalam sistem Anda beserta jumlah barang yang terkait.
          </p>
        </div>
      </div>

      <ClientCategoryList initialCategories={categories} />
    </div>
  );
}
