"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createProduct(data: { sku?: string; name: string; price: number; stock: number; categoryId: number }) {
  if (!data.name.trim()) return { error: "Nama produk tidak boleh kosong" };
  if (data.price < 0) return { error: "Harga tidak valid" };
  if (data.stock < 0) return { error: "Stok tidak valid" };
  if (!data.categoryId) return { error: "Kategori harus dipilih" };

  // Bersihkan SKU kosong agar tidak disimpan sebagai ""
  const payload = {
    ...data,
    sku: data.sku?.trim() || null,
  };

  try {
    const product = await prisma.product.create({ data: payload });
    revalidatePath("/products");
    return { success: true, product };
  } catch (error: any) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("sku")) {
      return { error: "Kode SKU sudah digunakan oleh produk lain" };
    }
    return { error: "Gagal menambahkan produk" };
  }
}

export async function updateProduct(id: number, data: { sku?: string; name: string; price: number; stock: number; categoryId: number }) {
  if (!data.name.trim()) return { error: "Nama produk tidak boleh kosong" };

  const payload = {
    ...data,
    sku: data.sku?.trim() || null,
  };

  try {
    await prisma.product.update({
      where: { id },
      data: payload,
    });
    revalidatePath("/products");
    return { success: true };
  } catch (error: any) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("sku")) {
      return { error: "Kode SKU sudah digunakan oleh produk lain" };
    }
    return { error: "Gagal mengubah produk" };
  }
}

export async function deleteProduct(id: number) {
  try {
    const usage = await prisma.transactionDetail.count({ where: { productId: id } });
    if (usage > 0) return { error: "Tidak dapat menghapus produk yang sudah memiliki riwayat transaksi" };

    await prisma.product.delete({ where: { id } });
    revalidatePath("/products");
    return { success: true };
  } catch (error) {
    return { error: "Gagal menghapus produk" };
  }
}
