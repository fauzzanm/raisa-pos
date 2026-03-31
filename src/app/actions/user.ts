"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function getUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, users };
  } catch (error: any) {
    return { error: "Gagal mengambil data pengguna." };
  }
}

export async function createUser(data: any) {
  try {
    const existing = await prisma.user.findUnique({
      where: { username: data.username },
    });

    if (existing) {
      return { error: "Username sudah digunakan." };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: data.name,
        username: data.username,
        password: hashedPassword,
        role: data.role,
      },
      select: { id: true, name: true, username: true, role: true },
    });

    revalidatePath("/users");
    return { success: true, user: newUser };
  } catch (error: any) {
    return { error: "Terjadi kesalahan saat membuat pengguna." };
  }
}

export async function updateUser(id: number, data: any) {
  try {
    const existing = await prisma.user.findUnique({
      where: { username: data.username },
    });

    if (existing && existing.id !== id) {
      return { error: "Username sudah digunakan oleh akun lain." };
    }

    const updateData: any = {
      name: data.name,
      username: data.username,
      role: data.role,
    };

    if (data.password && data.password.trim() !== "") {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, name: true, username: true, role: true },
    });

    revalidatePath("/users");
    return { success: true, user: updatedUser };
  } catch (error: any) {
    return { error: "Gagal memperbarui pengguna." };
  }
}

export async function deleteUser(id: number) {
  try {
    await prisma.user.delete({
      where: { id },
    });
    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2003') {
       return { error: "Tidak dapat menghapus pengguna ini karena memiliki riwayat transaksi/shift yang terikat." };
    }
    return { error: "Gagal menghapus pengguna." };
  }
}
