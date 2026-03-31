"use client";

import { useState, useEffect } from "react";
import { Save, Store, MapPin, Phone, FileText } from "lucide-react";

export default function SettingsPage() {
  const [storeName, setStoreName] = useState("");
  const [receiptHeader, setReceiptHeader] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [receiptFooter, setReceiptFooter] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load from localStorage on mount
    setStoreName(localStorage.getItem("pos_storeName") || "Retail POS");
    setReceiptHeader(localStorage.getItem("pos_receiptHeader") || "RAISA BOUTIQUE");
    setStoreAddress(localStorage.getItem("pos_storeAddress") || "");
    setStorePhone(localStorage.getItem("pos_storePhone") || "");
    setReceiptFooter(localStorage.getItem("pos_receiptFooter") || "Barang yang sudah dibeli tidak dapat ditukar/dikembalikan");
  }, []);

  const handleSave = () => {
    localStorage.setItem("pos_storeName", storeName);
    localStorage.setItem("pos_receiptHeader", receiptHeader);
    localStorage.setItem("pos_storeAddress", storeAddress);
    localStorage.setItem("pos_storePhone", storePhone);
    localStorage.setItem("pos_receiptFooter", receiptFooter);
    
    // Dispatch custom event for cross-component reactivity without reload
    window.dispatchEvent(new Event("settingsUpdated"));
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-in fade-in zoom-in duration-300">
      <div>
        <h1 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">Pengaturan Aplikasi</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Ubah konfigurasi profil toko, info struk kasir, dan preferensi sistem Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profil Toko Card */}
        <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition-colors">
          <h2 className="text-lg font-bold leading-6 text-gray-900 dark:text-white flex items-center gap-2 mb-6">
            <Store className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Pengaturan Profil & Struk
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Nama Toko (Nama Aplikasi)
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Store className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="block w-full rounded-xl border-0 py-3 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-bold transition-colors outline-none"
                  placeholder="Contoh: Raisa Boutique"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Header Struk Kasir
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pt-3 pl-3">
                  <FileText className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="text"
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  className="block w-full rounded-xl border-0 py-3 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-bold transition-colors outline-none"
                  placeholder="Contoh: RAISA BOUTIQUE JAKARTA"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Alamat Toko
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pt-3 pl-3">
                  <MapPin className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
                <textarea
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  rows={2}
                  className="block w-full rounded-xl border-0 py-3 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-medium transition-colors outline-none"
                  placeholder="Contoh: Jl. Sudirman No 123, Jakarta"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Nomor Telepon
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Phone className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="text"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  className="block w-full rounded-xl border-0 py-3 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-medium transition-colors outline-none"
                  placeholder="Contoh: 0812-3456-7890"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Catatan Bawah Struk
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pt-3 pl-3">
                  <FileText className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
                <textarea
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  rows={2}
                  className="block w-full rounded-xl border-0 py-3 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-medium transition-colors outline-none"
                  placeholder="Contoh: Barang yang sudah dibeli tidak dapat ditukar."
                />
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-indigo-600/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all active:scale-[0.98]"
              >
                <Save className="w-5 h-5" />
                {isSaved ? "Berhasil Disimpan!" : "Simpan Pengaturan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
