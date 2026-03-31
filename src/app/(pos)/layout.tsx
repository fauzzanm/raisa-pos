import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function POSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="flex h-screen w-full bg-slate-100 dark:bg-gray-950 font-sans overflow-hidden transition-colors">
      {/* Seluruh layar digunakan untuk POS interface demi kenyamanan kasir */}
      <main className="flex-1 w-full h-full flex flex-col">
        {children}
      </main>
    </div>
  );
}
