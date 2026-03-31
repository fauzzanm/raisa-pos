"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2, Box } from "lucide-react";
import { createProduct, updateProduct, deleteProduct } from "@/app/actions/product";

type CategoryData = { id: number; name: string };
type ProductData = {
  id: number;
  sku: string | null;
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  category: { name: string };
};

export default function ClientProductList({ 
  initialProducts, 
  categories 
}: { 
  initialProducts: ProductData[];
  categories: CategoryData[];
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleOpenModal = (product?: ProductData) => {
    if (product) {
      setEditingId(product.id);
      setSku(product.sku || "");
      setName(product.name);
      setPrice(product.price);
      setStock(product.stock);
      setCategoryId(product.categoryId);
    } else {
      setEditingId(null);
      setSku("");
      setName("");
      setPrice("");
      setStock("");
      setCategoryId(categories.length > 0 ? categories[0].id : "");
    }
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof price !== "number" || typeof stock !== "number" || typeof categoryId !== "number") {
      setErrorMsg("Mohon isi semua field dengan benar");
      return;
    }
    
    setLoading(true);
    setErrorMsg("");

    const payload = { sku: sku.trim() || undefined, name, price, stock, categoryId };
    let res;
    
    if (editingId) {
      res = await updateProduct(editingId, payload);
    } else {
      res = await createProduct(payload);
    }

    if (res?.error) {
      setErrorMsg(res.error);
    } else {
      handleCloseModal();
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus produk ini secara permanen?")) {
      const res = await deleteProduct(id);
      if (res?.error) {
        alert(res.error);
      }
    }
  };

  return (
    <>
      <div className="mt-4 sm:flex sm:items-center sm:justify-between">
        <div className="mt-4 sm:mt-0 sm:ml-auto">
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Produk
          </button>
        </div>
      </div>

      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5 dark:ring-gray-700 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">
                      Nama Produk
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Kode SKU
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Kategori
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Harga
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Stok
                    </th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                  {initialProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Belum ada data produk di inventaris Anda.
                      </td>
                    </tr>
                  ) : (
                    initialProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6">
                          <div className="flex items-center">
                            <Box className="h-5 w-5 text-gray-400 dark:text-gray-500 mr-2" />
                            {product.name}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {product.sku ? (
                            <span className="inline-flex items-center rounded-md bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 ring-1 ring-inset ring-slate-600/20 dark:ring-slate-400/20">
                              {product.sku}
                            </span>
                          ) : (
                            <span className="text-gray-300 dark:text-gray-600 italic text-xs">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-900/40 px-2 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 ring-1 ring-inset ring-indigo-600/20 dark:ring-indigo-400/20">
                            {product.category.name}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-white">
                          Rp {product.price.toLocaleString("id-ID")}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {product.stock}
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <button
                            onClick={() => handleOpenModal(product)}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200 mr-4 transition-colors"
                          >
                            <Edit2 className="h-4 w-4 inline" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-200 transition-colors"
                          >
                            <Trash2 className="h-4 w-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingId ? "Edit Produk" : "Tambah Produk Baru"}
            </h3>
            
            {categories.length === 0 ? (
              <div>
                <div className="rounded-md bg-yellow-50 dark:bg-yellow-900/30 p-4 mb-4 text-sm text-yellow-800 dark:text-yellow-400">
                  Silakan tambahkan Kategori terlebih dahulu sebelum menambah produk.
                </div>
                <div className="mt-6 flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors focus:ring-2 focus:ring-indigo-500"
                  >
                    Oke
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{errorMsg}</p>}
                
                {/* SKU */}
                <div>
                  <label htmlFor="sku" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Kode SKU
                    <span className="ml-1 text-xs text-gray-400 dark:text-gray-500 font-normal">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    id="sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase().replace(/\s/g, ""))}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-mono font-semibold tracking-wider uppercase placeholder:normal-case placeholder:tracking-normal"
                    placeholder="Contoh: PRD-001"
                  />
                </div>

                {/* Nama Produk */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Produk</label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                  />
                </div>

                {/* Kategori */}
                <div>
                  <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Kategori</label>
                  <select
                    id="categoryId"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                  >
                    <option value="" disabled>Pilih Kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Harga & Stok */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Harga (Rp)</label>
                    <input
                      type="number"
                      id="price"
                      required
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="stock" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stok Barang</label>
                    <input
                      type="number"
                      id="stock"
                      required
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(Number(e.target.value))}
                      className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors focus:ring-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                  >
                    {loading ? "Menyimpan..." : "Simpan Produk"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
