"use client";

import * as XLSX from "xlsx";
import { format } from "date-fns";

export default function ExportExcelButton({ 
  transactions, 
  period,
  startDate,
  endDate
}: { 
  transactions: any[];
  period: string;
  startDate?: string;
  endDate?: string;
}) {
  const handleExport = () => {
    if (!transactions || transactions.length === 0) {
      alert("Tidak ada data transaksi untuk diekspor.");
      return;
    }

    // Flatten: 1 baris per produk (bukan 1 baris per transaksi)
    const excelData: any[] = [];
    let rowNo = 1;

    transactions.forEach((t) => {
      if (t.details.length === 0) {
        // Transaksi tanpa detail produk (edge case)
        excelData.push({
          "No": rowNo++,
          "Tgl Transaksi": format(new Date(t.createdAt), "dd-MM-yyyy HH:mm:ss"),
          "Nama Pembeli": t.customerName || "-",
          "Nama Sales": t.salesName || "-",
          "Nama Kasir": t.cashier?.name || "Kasir",
          "Nama Produk": "-",
          "Kuantitas": 0,
          "Subtotal Produk (Rp)": 0,
          "Metode Pembayaran": t.method,
          "Diskon (Rp)": t.discountAmount || 0,
          "Pajak PPN (Rp)": t.taxAmount || 0,
          "Total Transaksi (Rp)": t.totalAmount,
        });
      } else {
        t.details.forEach((d: any, idx: number) => {
          excelData.push({
            "No": idx === 0 ? rowNo++ : "",   // Nomor hanya di baris pertama transaksi
            "Tgl Transaksi": idx === 0 ? format(new Date(t.createdAt), "dd-MM-yyyy HH:mm:ss") : "",
            "Nama Pembeli": idx === 0 ? (t.customerName || "-") : "",
            "Nama Sales": idx === 0 ? (t.salesName || "-") : "",
            "Nama Kasir": idx === 0 ? (t.cashier?.name || "Kasir") : "",
            "Nama Produk": d.product?.name || "-",
            "Kuantitas": d.quantity,
            "Subtotal Produk (Rp)": d.subtotal,
            "Metode Pembayaran": idx === 0 ? t.method : "",
            "Diskon (Rp)": idx === 0 ? (t.discountAmount || 0) : "",
            "Pajak PPN (Rp)": idx === 0 ? (t.taxAmount || 0) : "",
            "Total Transaksi (Rp)": idx === 0 ? t.totalAmount : "",
          });
        });
      }
    });

    // Membuat worksheet & workbook Excel baru
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    
    // Auto-width columns logic sederhana
    const colWidths = [
      { wch: 5 },  // No
      { wch: 22 }, // Tgl Transaksi
      { wch: 20 }, // Nama Pembeli
      { wch: 20 }, // Nama Sales
      { wch: 18 }, // Nama Kasir
      { wch: 30 }, // Nama Produk
      { wch: 10 }, // Kuantitas
      { wch: 18 }, // Subtotal Produk
      { wch: 18 }, // Metode Pembayaran
      { wch: 14 }, // Diskon
      { wch: 14 }, // Pajak
      { wch: 20 }, // Total Transaksi
    ];
    worksheet["!cols"] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Penjualan");

    // Generate dan download file Excel
    const dateQuery = format(new Date(), "yyyy-MM-dd");
    
    let periodName = "Harian";
    if (period === "monthly") periodName = "Bulanan";
    if (period === "yearly") periodName = "Tahunan";
    if (period === "custom") {
      periodName = `Kustom_${startDate || ""}${(startDate && endDate) ? "_sd_" : ""}${endDate || ""}`;
    }
    
    XLSX.writeFile(workbook, `Laporan_Penjualan_${periodName}_${dateQuery}.xlsx`);
  };

  return (
    <button
      onClick={handleExport}
      type="button"
      className="block rounded-xl bg-emerald-600 px-5 py-2.5 text-center text-sm font-bold text-white shadow-sm hover:bg-emerald-500 hover:shadow-md transition-all sm:w-auto"
    >
      Export Excel (.xlsx)
    </button>
  );
}
