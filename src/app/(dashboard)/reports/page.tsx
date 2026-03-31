import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import ExportExcelButton from "@/components/ExportExcelButton";
import ReportFilterControls from "@/components/ReportFilterControls";

export const dynamic = "force-dynamic";

export default async function ReportsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const startDate = typeof searchParams.startDate === "string" ? searchParams.startDate : undefined;
  const endDate = typeof searchParams.endDate === "string" ? searchParams.endDate : undefined;
  const period = typeof searchParams.period === "string" ? searchParams.period : (!startDate && !endDate ? "daily" : "custom");

  let dateFilter: any = {};
  const now = new Date();

  if (period === "custom" && (startDate || endDate)) {
    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(`${startDate}T00:00:00`),
        lte: new Date(`${endDate}T23:59:59`),
      };
    } else if (startDate) {
      // Jika hanya startDate, anggap user ingin memfilter HANYA pada tanggal tersebut
      dateFilter = {
        gte: new Date(`${startDate}T00:00:00`),
        lte: new Date(`${startDate}T23:59:59`),
      };
    } else if (endDate) {
      // Jika hanya endDate, ambil semua data sampai tanggal tersebut
      dateFilter = {
        lte: new Date(`${endDate}T23:59:59`),
      };
    }
  } else if (period === "monthly") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    dateFilter = { gte: startOfMonth, lte: endOfMonth };
  } else if (period === "yearly") {
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    dateFilter = { gte: startOfYear, lte: endOfYear };
  } else {
    // Default: daily
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    dateFilter = { gte: startOfDay, lte: endOfDay };
  }

  const transactions = await prisma.transaction.findMany({
    where: { createdAt: dateFilter },
    include: {
      cashier: { select: { name: true, username: true } },
      details: {
        include: { product: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalRevenue = transactions.reduce((sum: number, tx: any) => sum + tx.totalAmount, 0);
  const revenueCash = transactions.reduce((sum: number, tx: any) => tx.method === 'CASH' ? sum + tx.totalAmount : sum, 0);
  const revenueEDC = transactions.reduce((sum: number, tx: any) => tx.method === 'EDC / DEBIT' ? sum + tx.totalAmount : sum, 0);
  const revenueQRIS = transactions.reduce((sum: number, tx: any) => tx.method === 'QRIS' ? sum + tx.totalAmount : sum, 0);

  const tabs = [
    { id: "daily", label: "Harian" },
    { id: "monthly", label: "Bulanan" },
    { id: "yearly", label: "Tahunan" },
    ...(period === "custom" || startDate || endDate ? [{ id: "custom", label: "Kustom" }] : []),
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">Laporan Penjualan</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Riwayat seluruh transaksi yang telah dilakukan di sistem POS.
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row items-end space-y-4 sm:space-y-0 sm:space-x-4">
          <ReportFilterControls startDate={startDate} endDate={endDate} />
          <ExportExcelButton transactions={transactions} period={period} startDate={startDate} endDate={endDate} />
        </div>
      </div>

      <div className="mb-6 flex space-x-2 border-b border-gray-200 dark:border-gray-700 pb-4">
        {tabs.map((tab) => (
          <a
            key={tab.id}
            href={`/reports?period=${tab.id}`}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              period === tab.id
                ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {tab.label}
          </a>
        ))}
      </div>

      <div className="space-y-5">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative overflow-hidden rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 px-4 pb-6 pt-5 shadow-sm border border-indigo-100 dark:border-indigo-800/30 sm:px-6 sm:pt-6 lg:col-span-2">
            <dt>
              <p className="truncate text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">Total Pendapatan Keseluruhan</p>
            </dt>
            <dd className="flex items-baseline pb-1 sm:pb-2 mt-2">
              <p className="text-4xl font-black text-indigo-700 dark:text-indigo-400">Rp {totalRevenue.toLocaleString("id-ID")}</p>
            </dd>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-900 px-4 pb-6 pt-5 shadow-sm border border-gray-100 dark:border-gray-800 sm:px-6 sm:pt-6">
            <dt>
              <p className="truncate text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Transaksi</p>
            </dt>
            <dd className="flex items-baseline pb-1 sm:pb-2 mt-2">
              <p className="text-4xl font-black text-gray-900 dark:text-white">{transactions.length}</p>
            </dd>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 px-4 pb-6 pt-5 shadow-sm border border-emerald-100 dark:border-emerald-800/30 sm:px-6 sm:pt-6">
            <dt>
              <p className="truncate text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Pendapatan Tunai</p>
            </dt>
            <dd className="flex items-baseline pb-1 sm:pb-2 mt-2">
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">Rp {revenueCash.toLocaleString("id-ID")}</p>
            </dd>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-blue-50 dark:bg-blue-900/10 px-4 pb-6 pt-5 shadow-sm border border-blue-100 dark:border-blue-800/30 sm:px-6 sm:pt-6">
            <dt>
              <p className="truncate text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Pendapatan EDC / Debit</p>
            </dt>
            <dd className="flex items-baseline pb-1 sm:pb-2 mt-2">
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">Rp {revenueEDC.toLocaleString("id-ID")}</p>
            </dd>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-violet-50 dark:bg-violet-900/10 px-4 pb-6 pt-5 shadow-sm border border-violet-100 dark:border-violet-800/30 sm:px-6 sm:pt-6">
            <dt>
              <p className="truncate text-sm font-bold text-violet-700 dark:text-violet-400 uppercase tracking-wider">Pendapatan QRIS</p>
            </dt>
            <dd className="flex items-baseline pb-1 sm:pb-2 mt-2">
              <p className="text-2xl font-bold text-violet-700 dark:text-violet-400">Rp {revenueQRIS.toLocaleString("id-ID")}</p>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5 dark:ring-gray-700 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">
                      Waktu Transaksi
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Metode
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Penjual
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Nama Sales
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Nama Pelanggan
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Items
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900 dark:text-white pr-6">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                  {transactions.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-gray-900 dark:text-white font-medium sm:pl-6">
                        {format(new Date(tx.createdAt), "dd MMM yyyy, HH:mm", { locale: id })}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <span className="inline-flex items-center rounded-md bg-green-50 dark:bg-green-900/30 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400 ring-1 ring-inset ring-green-600/20 dark:ring-green-400/20">
                          {tx.method}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {tx.cashier.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {tx.salesName ? (
                          <span className="font-medium text-indigo-700 dark:text-indigo-300">{tx.salesName}</span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-600 italic">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {tx.customerName ? (
                          <span className="font-medium text-gray-700 dark:text-gray-200">{tx.customerName}</span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-600 italic">-</span>
                        )}
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                        {tx.details.map((d: any) => `${d.product.name} (${d.quantity}x)`).join(", ")}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-white font-bold text-right pr-6">
                        Rp {tx.totalAmount.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Belum ada riwayat transaksi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
