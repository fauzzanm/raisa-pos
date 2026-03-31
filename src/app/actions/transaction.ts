"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

type CartItem = {
  productId: number;
  quantity: number;
  subtotal: number;
};

export async function processTransaction(data: {
  cashierId: number;
  customerName?: string;
  salesName?: string;
  method: string;
  discountAmt?: number;
  taxAmt?: number;
  totalPaid?: number;
  items: CartItem[];
}) {
  if (data.items.length === 0) return { error: "Keranjang belanja kosong" };

  try {
    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;

      // Validate stock and calculate total
      for (const item of data.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan`);
        if (product.stock < item.quantity) {
          throw new Error(`Stok produk ${product.name} tidak mencukupi (Sisa: ${product.stock})`);
        }
        totalAmount += item.subtotal;
      }

      // Use totalPaid if provided (with discount/tax), otherwise use sum of subtotals
      const finalTotal = data.totalPaid ?? totalAmount;

      // Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          customerName: data.customerName || null,
          salesName: data.salesName || null,
          totalAmount: finalTotal,
          discountAmount: data.discountAmt ?? 0,
          taxAmount: data.taxAmt ?? 0,
          method: data.method,
          cashierId: data.cashierId,
          details: {
            create: data.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              subtotal: item.subtotal,
            })),
          },
        },
      });

      // Update product stock
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return transaction;
    });

    revalidatePath("/products");
    revalidatePath("/pos");
    revalidatePath("/dashboard");
    return { success: true, transactionId: result.id };
  } catch (error: any) {
    return { error: error.message || "Gagal memproses transaksi" };
  }
}
