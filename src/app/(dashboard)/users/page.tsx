import prisma from "@/lib/prisma";
import ClientUserList from "@/components/users/ClientUserList";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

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

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">Manajemen Pengguna</h1>
          <p className="mt-2 text-sm text-gray-400">
            Daftar seluruh akun karyawan (Admin & Kasir) yang memiliki askses ke dalam sistem retail ini.
          </p>
        </div>
      </div>

      <ClientUserList initialUsers={users} />
    </div>
  );
}
