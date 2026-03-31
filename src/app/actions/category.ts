"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCategory(name: string) {
  if (!name.trim()) return { error: "Nama kategori tidak boleh kosong" };
  try {
    const category = await prisma.category.create({
      data: { name },
    });
    revalidatePath("/categories");
    return { success: true, category };
  } catch (error) {
    return { error: "Gagal menambahkan kategori" };
  }
}

export async function updateCategory(id: number, name: string) {
  if (!name.trim()) return { error: "Nama kategori tidak boleh kosong" };
  try {
    await prisma.category.update({
      where: { id },
      data: { name },
    });
    revalidatePath("/categories");
    return { success: true };
  } catch (error) {
    return { error: "Gagal mengubah kategori" };
  }
}

export async function deleteCategory(id: number) {
  try {
    // Check if category has products
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      return { error: "Tidak dapat menghapus kategori yang masih memiliki produk" };
    }

    await prisma.category.delete({
      where: { id },
    });
    revalidatePath("/categories");
    return { success: true };
  } catch (error) {
    return { error: "Gagal menghapus kategori" };
  }
}
