import prisma from "@/lib/prisma";
import PosInterface from "@/components/pos/PosInterface";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function POSPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const products = await prisma.product.findMany({
    include: {
      category: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <PosInterface 
      products={products} 
      cashierId={Number(session.user.id)} 
      cashierName={session.user.name || "Kasir"}
      role={session.user.role}
    />
  );
}
