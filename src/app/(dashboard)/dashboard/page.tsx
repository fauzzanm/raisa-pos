import prisma from "@/lib/prisma";
import { Package, Users, Store, DollarSign, TrendingUp } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SalesChart from "@/components/dashboard/SalesChart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Ambil statistik sederhana dari DB
  const totalProducts = await prisma.product.count();
  const totalCategories = await prisma.category.count();
  const totalUsers = await prisma.user.count({
    where: { role: "CASHIER" }
  });
  
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const transactionsToday = await prisma.transaction.aggregate({
    _sum: { totalAmount: true },
    where: {
      createdAt: {
        gte: today,
      }
    }
  });

  const incomeToday = transactionsToday._sum.totalAmount || 0;

  // Ambil semua transaksi hari ini untuk ditampilkan (diulang dari awal setiap tanggal baru)
  const recentTransactions = await prisma.transaction.findMany({
    where: {
      createdAt: {
        gte: today,
      }
    },
    orderBy: { createdAt: "desc" },
    include: {
      cashier: {
        select: { name: true }
      }
    }
  });

  // Ambil data penjualan 7 hari terakhir untuk grafik
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0,0,0,0);

  const pastWeekTransactions = await prisma.transaction.findMany({
    where: {
      createdAt: {
        gte: sevenDaysAgo
      }
    },
    select: {
      totalAmount: true,
      createdAt: true
    }
  });

  // Kelompokkan pendapatan per hari untuk grafik
  const chartDataMap = new Map();
  // Inisialisasi 7 hari terakhir dengan 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString("id-ID", { day: 'numeric', month: 'short' });
    chartDataMap.set(dateStr, 0);
  }

  // Isi data nyata ke map
  pastWeekTransactions.forEach(t => {
    const dateStr = t.createdAt.toLocaleDateString("id-ID", { day: 'numeric', month: 'short' });
    if(chartDataMap.has(dateStr)) {
      chartDataMap.set(dateStr, chartDataMap.get(dateStr) + t.totalAmount);
    }
  });

  const salesData = Array.from(chartDataMap).map(([date, total]) => ({ date, total }));

  const lowStockProducts = await prisma.product.findMany({
    where: { stock: { lt: 5 } },
    take: 5,
    orderBy: { stock: "asc" },
    include: { category: true }
  });

  const stats = [
    { name: "Total Pendapatan Hari Ini", stat: `Rp ${incomeToday.toLocaleString("id-ID")}`, icon: DollarSign, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-900/40" },
    { name: "Total Produk", stat: totalProducts.toString(), icon: Package, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-100 dark:bg-indigo-900/40" },
    { name: "Total Kategori", stat: totalCategories.toString(), icon: Store, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-900/40" },
    { name: "Kasir Aktif", stat: totalUsers.toString(), icon: Users, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/40" },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 dark:text-white sm:truncate sm:text-3xl sm:tracking-tight">
          Selamat datang kembali, {session?.user?.name || "Admin"} 👋
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Terus pantau perkembangan toko ritel Anda secara real-time.</p>
      </div>

      <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.name}
            className="relative overflow-hidden rounded-3xl bg-white dark:bg-gray-900/40 px-5 pb-6 pt-5 shadow-[0_4px_24px_rgba(0,0,0,0.02)] dark:shadow-none ring-1 ring-gray-100 dark:ring-gray-800/60 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:ring-gray-200 dark:hover:ring-gray-700 sm:px-6 sm:pt-6 group"
          >
            <dt>
              <div className={`absolute rounded-2xl ${item.bg} p-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
              </div>
              <p className="ml-16 truncate text-sm font-medium text-gray-500 dark:text-gray-400">
                {item.name}
              </p>
            </dt>
            <dd className="ml-16 flex items-baseline pb-1 sm:pb-2">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {item.stat}
              </p>
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grafik Penjualan */}
        <div className="lg:col-span-2 rounded-3xl ring-1 ring-gray-100 dark:ring-gray-800/60 bg-white dark:bg-gray-900/40 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col transition-all duration-300 hover:shadow-md">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-base font-semibold leading-6 text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Grafik Penjualan 7 Hari Terakhir
            </h2>
          </div>
          <SalesChart data={salesData} />
        </div>

        {/* Peringatan Stok */}
        <div className="rounded-3xl ring-1 ring-red-100 dark:ring-red-900/30 bg-white dark:bg-gray-900/40 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col transition-all duration-300 hover:shadow-[0_8px_30px_rgba(239,68,68,0.05)]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-semibold leading-6 text-red-700 dark:text-red-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Peringatan Stok Menipis
            </h2>
            <span className="bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-full">
              {lowStockProducts.length} Item
            </span>
          </div>
          
          <div className="flex-1 rounded-lg border border-red-50 dark:border-red-900/30 overflow-hidden">
            {lowStockProducts.length === 0 ? (
               <div className="h-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400 min-h-32 p-4 text-center">
                 Semua stok produk tersedia dalam kondisi aman.
               </div>
            ) : (
              <ul className="divide-y divide-red-50 dark:divide-red-900/30 bg-red-50/20 dark:bg-red-900/10 h-full overflow-y-auto max-h-[300px] custom-scrollbar">
                {lowStockProducts.map((prod: any) => (
                  <li key={prod.id} className="p-4 flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm truncate">{prod.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{prod.category.name}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-xs font-semibold text-red-600 dark:text-red-400">Sisa:</span>
                      <p className="text-xl font-black text-red-700 dark:text-red-400">{prod.stock}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Daftar Transaksi Terakhir */}
        <div className="rounded-3xl ring-1 ring-gray-100 dark:ring-gray-800/60 bg-white dark:bg-gray-900/40 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col transition-all duration-300 hover:shadow-md">
          <h2 className="text-base font-semibold leading-6 text-gray-900 dark:text-white mb-6">Aktivitas Transaksi Hari Ini</h2>
          
          <div className="flex-1 overflow-y-auto pr-2 max-h-[350px] custom-scrollbar scroll-smooth">
            {recentTransactions.length === 0 ? (
              <div className="h-full flex items-center justify-center rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 min-h-[200px]">
                <span className="text-sm text-gray-500 dark:text-gray-400">Belum ada transaksi sama sekali.</span>
              </div>
            ) : (
              <div className="flow-root">
                <ul role="list" className="-mb-8">
                  {recentTransactions.map((trx, idx) => (
                    <li key={trx.id}>
                      <div className="relative pb-8">
                        {idx !== recentTransactions.length - 1 ? (
                          <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
                        ) : null}
                        <div className="relative flex items-start space-x-3">
                          <div className="relative">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 ring-8 ring-white dark:ring-gray-900">
                              <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 py-0.5">
                            <div className="text-sm">
                              <span className="font-medium text-gray-900 dark:text-white mr-2">
                                Transaksi Aktif
                              </span>
                              <span className="inline-flex rounded-full bg-indigo-50 dark:bg-indigo-900/40 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                                {trx.method}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-col gap-1 text-sm text-gray-500 dark:text-gray-400">
                              <p className="font-bold text-gray-900 dark:text-gray-300">
                                Rp {trx.totalAmount.toLocaleString("id-ID")}
                              </p>
                              <div className="flex gap-2 text-xs">
                                <span>Kasir: {trx.cashier.name}</span>
                                {trx.salesName && <span>| Sales: {trx.salesName}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right text-xs whitespace-nowrap text-gray-500 dark:text-gray-400 flex flex-col items-end">
                            <time dateTime={trx.createdAt.toISOString()}>
                              {trx.createdAt.toLocaleDateString("id-ID", { month: 'short', day: 'numeric' })}
                            </time>
                            <span>{trx.createdAt.toLocaleTimeString("id-ID", { hour: '2-digit', minute:'2-digit' })}</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
