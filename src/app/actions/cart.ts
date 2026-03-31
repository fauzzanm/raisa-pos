"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function saveHoldCart(cashierId: number, customerName: string, cartData: any[]) {
  try {
    const hold = await prisma.holdCart.create({
      data: {
        cashierId,
        customerName: customerName || "Pelanggan",
        cartData: JSON.stringify(cartData),
      },
    });
    revalidatePath("/pos");
    return { success: true, holdId: hold.id };
  } catch (error: any) {
    return { error: error.message || "Gagal menyimpan keranjang" };
  }
}

export async function getHoldCarts(cashierId: number) {
  try {
    const holds = await prisma.holdCart.findMany({
      where: { cashierId },
      orderBy: { createdAt: "desc" },
    });
    return holds;
  } catch (error) {
    return [];
  }
}

export async function deleteHoldCart(id: number) {
  try {
    await prisma.holdCart.delete({ where: { id } });
    revalidatePath("/pos");
    return { success: true };
  } catch (error: any) {
    return { error: "Gagal menghapus cart tertunda" };
  }
}
