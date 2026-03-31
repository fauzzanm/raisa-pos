"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, ShoppingCart, Plus, Minus, Trash2, LogOut, ArrowLeft, Receipt, Wallet, Save, Clock, Percent, Moon, Sun, X, ChevronUp } from "lucide-react";
import { signOut } from "next-auth/react";
import { processTransaction } from "@/app/actions/transaction";

import { saveHoldCart, getHoldCarts, deleteHoldCart } from "@/app/actions/cart";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";

// Tipe Data untuk Produk di dalam POS
type ProductData = {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: { name: string };
};

type CartItem = ProductData & { quantity: number };

export default function PosInterface({ 
  products,
  cashierId,
  cashierName,
  role
}: { 
  products: ProductData[];
  cashierId: number;
  cashierName: string;
  role: string;
}) {
  const router = useRouter();
  const { isDark, toggleDark } = useTheme();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  
  // Fitur Diskon & Pajak (Persentase)
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [taxPct, setTaxPct] = useState<number>(0);
  const [customerName, setCustomerName] = useState("");
  const [salesName, setSalesName] = useState("");
  const [lastTransaction, setLastTransaction] = useState<any>(null);

  // Fitur Hold Cart
  const [holdCarts, setHoldCarts] = useState<any[]>([]);
  const [showHoldModal, setShowHoldModal] = useState(false);

  // Mobile Cart State
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Payment UI States
  const [showCalculatorModal, setShowCalculatorModal] = useState(false);
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  const fetchHoldCarts = async () => {
    const list = await getHoldCarts(cashierId);
    setHoldCarts(list);
  };

  // Fetch Hold Carts
  useEffect(() => {
    fetchHoldCarts();
  }, [cashierId]);

  // Print settings
  const [storeInfo, setStoreInfo] = useState({
    name: "Retail POS",
    header: "RAISA BOUTIQUE",
    address: "",
    phone: "",
    footer: "Barang yang sudah dibeli tidak dapat ditukar/dikembalikan"
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      setStoreInfo({
        name: localStorage.getItem("pos_storeName") || "Retail POS",
        header: localStorage.getItem("pos_receiptHeader") || "RAISA BOUTIQUE",
        address: localStorage.getItem("pos_storeAddress") || "",
        phone: localStorage.getItem("pos_storePhone") || "",
        footer: localStorage.getItem("pos_receiptFooter") || "Barang yang sudah dibeli tidak dapat ditukar/dikembalikan"
      });
    }
  }, []);



  // Filter search
  const filteredProducts = useMemo(() => {
    return products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  }, [products, search]);

  const addToCart = (product: ProductData) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Stok ${product.name} tidak cukup.`);
          return prev;
        }
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      if (product.stock < 1) {
        alert("Stok produk habis!");
        return prev;
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        if (newQty > item.stock) {
          alert("Melebihi batas stok tersedia");
          return item;
        }
        if (newQty < 1) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotalCart = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);
  
  const discountRp = useMemo(() => (subtotalCart * discountPct) / 100, [subtotalCart, discountPct]);
  const subAfterDiscount = subtotalCart - discountRp;
  const taxRp = useMemo(() => (subAfterDiscount * taxPct) / 100, [subAfterDiscount, taxPct]);
  const totalAkhir = subAfterDiscount + taxRp;

  // -- HOLD CART HANDLERS --
  const handleHoldCart = async () => {
    if (cart.length === 0) return;
    const custName = prompt("Nama Pelanggan / Referensi Keranjang Tertunda:");
    if (!custName) return;
    
    setLoading(true);
    const res = await saveHoldCart(cashierId, custName, cart);
    if (res.success) {
      setCart([]);
      setDiscountPct(0);
      setTaxPct(0);
      fetchHoldCarts();
    } else {
      alert(res.error);
    }
    setLoading(false);
  };
  
  const handleRestoreHold = async (hold: any) => {
    if (cart.length > 0) {
      const confirmReplace = confirm("Keranjang saat ini tidak kosong. Ganti dengan keranjang tersimpan ini?");
      if (!confirmReplace) return;
    }
    setCart(JSON.parse(hold.cartData));
    await deleteHoldCart(hold.id);
    fetchHoldCarts();
    setShowHoldModal(false);
  };

  // -- CHECKOUT --
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);

    const payload = {
      cashierId,
      customerName: customerName.trim() || undefined,
      salesName: salesName.trim() || undefined,
      method: paymentMethod,
      discountAmt: discountRp,
      taxAmt: taxRp,
      totalPaid: totalAkhir,
      items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
      }))
    };

    const res = await processTransaction(payload);
    
    if (res?.error) {
      alert("Error: " + res.error);
    } else {
      // Setup data struk
      setLastTransaction({
        date: new Date().toLocaleString("id-ID"),
        cashier: cashierName,
        sales: salesName.trim() || "-",
        customer: customerName.trim() || "-",
        items: cart.map(item => ({ ...item })),
        subtotal: subtotalCart,
        discount: discountRp,
        tax: taxRp,
        total: totalAkhir,
        method: paymentMethod
      });

      setShowCalculatorModal(false);
      setShowSuccessModal(true);
      
      setCart([]);
      setDiscountPct(0);
      setTaxPct(0);
      setCustomerName("");
      setSalesName("");
      setIsCartOpen(false); // Close cart on mobile after success
      router.refresh();
    }
    setLoading(false);
  };

  const openCalculator = () => {
    setCashGiven(0); // Mulai dari 0 agar kasir bisa input numpad dari awal
    setShowCalculatorModal(true);
  };

  const handleNumpad = (val: string) => {
    if (val === 'C') {
      setCashGiven(0);
    } else if (val === 'DEL') {
      setCashGiven(prev => Math.floor(prev / 10)); // hapus digit terakhir
    } else {
      setCashGiven(prev => {
        const str = prev === 0 ? val : prev.toString() + val;
        // Batasi panjang angka (misalnya ratusan miliar) untuk cegah overflow
        if (str.length > 12) return prev;
        return parseInt(str, 10);
      });
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { margin: 0; size: auto; }
          body * { visibility: hidden; }
          #receipt-print, #receipt-print * { visibility: visible; }
          #receipt-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: 320px;
            padding: 15px;
            margin: 0;
            font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
            font-size: 12px;
            color: #000;
            background: white;
            display: block !important;
          }
        }
      `}} />

      {/* Komponen Struk (Hanya terlihat saat print) */}
      <div id="receipt-print" className="hidden print:block absolute top-0 left-0 bg-white text-black w-[320px] z-[9999] p-4" style={{ fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", letterSpacing: "0.2px", lineHeight: "1.4" }}>
        
        {/* Header Toko */}
        <div style={{ textAlign: "center", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px dashed #bbb" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "800", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>{storeInfo.header}</h2>
          {storeInfo.address && <p style={{ margin: "0 0 2px 0", fontSize: "11px", color: "#333" }}>{storeInfo.address}</p>}
          {storeInfo.phone && <p style={{ margin: "0", fontSize: "11px", color: "#333" }}>Telp: {storeInfo.phone}</p>}
          {(!storeInfo.address && !storeInfo.phone) && <p style={{ margin: "0", fontSize: "11px", color: "#333" }}>Struk Penjualan</p>}
        </div>
        
        {lastTransaction && (
          <>
            {/* Info Transaksi */}
            <div style={{ marginBottom: "16px", paddingBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px" }}>
                <span style={{ color: "#555" }}>Waktu</span>
                <span style={{ fontWeight: "600" }}>{lastTransaction.date}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px" }}>
                <span style={{ color: "#555" }}>Kasir</span>
                <span style={{ fontWeight: "600" }}>{lastTransaction.cashier}</span>
              </div>
              {lastTransaction.sales !== "-" && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px" }}>
                  <span style={{ color: "#555" }}>Pramuniaga</span>
                  <span style={{ fontWeight: "600" }}>{lastTransaction.sales}</span>
                </div>
              )}
              {lastTransaction.customer !== "-" && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
                  <span style={{ color: "#555" }}>Pelanggan</span>
                  <span style={{ fontWeight: "600", color: "#111" }}>{lastTransaction.customer}</span>
                </div>
              )}
            </div>

            {/* List Barang */}
            <div style={{ marginBottom: "12px", borderTop: "1px dashed #bbb", borderBottom: "1px dashed #bbb", padding: "12px 0" }}>
              {lastTransaction.items.map((item: any, idx: number) => (
                <div key={idx} style={{ marginBottom: idx === lastTransaction.items.length - 1 ? "0" : "8px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "2px", color: "#000" }}>{item.name}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
                    <span style={{ color: "#555" }}>{item.quantity} x Rp {item.price.toLocaleString("id-ID")}</span>
                    <span style={{ fontWeight: "600", color: "#000" }}>Rp {(item.quantity * item.price).toLocaleString("id-ID")}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Pembayaran */}
            <div style={{ marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px dashed #bbb" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px" }}>
                <span style={{ color: "#555" }}>Subtotal</span>
                <span style={{ fontWeight: "500" }}>Rp {lastTransaction.subtotal.toLocaleString("id-ID")}</span>
              </div>
              {lastTransaction.discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px" }}>
                  <span style={{ color: "#555" }}>Diskon</span>
                  <span style={{ fontWeight: "500" }}>- Rp {lastTransaction.discount.toLocaleString("id-ID")}</span>
                </div>
              )}
              {lastTransaction.tax > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px" }}>
                  <span style={{ color: "#555" }}>Pajak (PPN)</span>
                  <span style={{ fontWeight: "500" }}>Rp {lastTransaction.tax.toLocaleString("id-ID")}</span>
                </div>
              )}
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "14px", fontWeight: "800", marginTop: "10px", color: "#000" }}>
                <span>TOTAL</span>
                <span>Rp {lastTransaction.total.toLocaleString("id-ID")}</span>
              </div>
            </div>

            {/* Metode & Kembalian */}
            <div style={{ marginBottom: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px" }}>
                <span style={{ color: "#555" }}>Metode Pembayaran</span>
                <span style={{ fontWeight: "700", padding: "1px 6px", backgroundColor: "#f3f4f6", borderRadius: "100px" }}>{lastTransaction.method}</span>
              </div>
              {lastTransaction.method === 'CASH' && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px" }}>
                    <span style={{ color: "#555" }}>Tunai Diterima</span>
                    <span style={{ fontWeight: "500" }}>Rp {cashGiven.toLocaleString("id-ID")}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
                    <span style={{ color: "#555" }}>Kembalian</span>
                    <span style={{ fontWeight: "700", color: "#000" }}>Rp {Math.max(0, cashGiven - lastTransaction.total).toLocaleString("id-ID")}</span>
                  </div>
                </>
              )}
            </div>
            
            <div style={{ textAlign: "center", marginTop: "24px" }}>
              <p style={{ margin: "0 0 6px 0", fontSize: "12px", fontWeight: "700", letterSpacing: "0.2px" }}>Terima Kasih Atas Kunjungan Anda</p>
              <p style={{ margin: "0", fontSize: "10px", color: "#555", fontStyle: "italic", maxWidth: "100%", wordWrap: "break-word" }}>{storeInfo.footer}</p>
            </div>
          </>
        )}
      </div>
      
      {/* Modal Draft/Hold Carts */}
      {showHoldModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Daftar Keranjang Tertunda
            </h2>
            <div className="max-h-[60vh] overflow-y-auto space-y-3">
              {holdCarts.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">Tidak ada data.</p>
              ) : (
                holdCarts.map(h => (
                  <div key={h.id} className="border border-gray-200 dark:border-gray-700 p-3 rounded-lg flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{h.customerName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(h.createdAt).toLocaleString("id-ID")}</p>
                    </div>
                    <button onClick={() => handleRestoreHold(h)} className="px-3 py-1.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold text-sm rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800">
                      Lanjutkan
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setShowHoldModal(false)} className="px-4 py-2 bg-gray-100 dark:bg-gray-800 font-bold rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Calculator Modal */}
      {showCalculatorModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-6 h-6 text-indigo-600 dark:text-indigo-400" /> 
              Kalkulator Pembayaran
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl">
                <span className="text-gray-500 dark:text-gray-400 font-semibold">Total Tagihan</span>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">Rp {totalAkhir.toLocaleString("id-ID")}</span>
              </div>
              
              {paymentMethod === 'CASH' ? (
                <>
                  <div className="mb-4">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 block text-center">Uang Dibayar</label>
                    <div className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-2xl text-3xl font-black text-center text-gray-900 dark:text-white">
                      Rp {cashGiven.toLocaleString("id-ID")}
                    </div>
                  </div>
                  
                  {/* Kalkulator Numpad */}
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    <button onClick={() => handleNumpad('1')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">1</button>
                    <button onClick={() => handleNumpad('2')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">2</button>
                    <button onClick={() => handleNumpad('3')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">3</button>
                    <button onClick={() => setCashGiven(totalAkhir)} className="p-3 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 rounded-xl text-sm font-bold shadow-sm hover:bg-indigo-200 dark:hover:bg-indigo-800/60 row-span-2 flex items-center justify-center flex-col gap-1"><Wallet className="w-5 h-5"/> Uang Pas</button>
                    
                    <button onClick={() => handleNumpad('4')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">4</button>
                    <button onClick={() => handleNumpad('5')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">5</button>
                    <button onClick={() => handleNumpad('6')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">6</button>

                    <button onClick={() => handleNumpad('7')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">7</button>
                    <button onClick={() => handleNumpad('8')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">8</button>
                    <button onClick={() => handleNumpad('9')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">9</button>
                    <button onClick={() => handleNumpad('C')} className="p-3 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl text-lg font-bold shadow-sm hover:bg-red-200 dark:hover:bg-red-800/60">C</button>

                    <button onClick={() => handleNumpad('0')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">0</button>
                    <button onClick={() => handleNumpad('00')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-lg font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">00</button>
                    <button onClick={() => handleNumpad('000')} className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-lg font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700">000</button>
                    <button onClick={() => handleNumpad('DEL')} className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center">DEL</button>
                  </div>
                  
                  <div className="flex justify-between items-center rounded-2xl p-4 border mt-2 border-indigo-100 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-900/10">
                    <span className="text-indigo-900 dark:text-indigo-200 font-bold text-sm">Kembalian</span>
                    <span className={`text-2xl font-black ${cashGiven < totalAkhir ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      Rp {Math.max(0, cashGiven - totalAkhir).toLocaleString("id-ID")}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center p-4 text-sm text-gray-500 dark:text-gray-400">
                  Pembayaran menggunakan <span className="font-bold">{paymentMethod}</span>.<br/>Pastikan nominal sesuai dengan tagihan.
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowCalculatorModal(false)}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                disabled={loading}
              >
                Batal
              </button>
              <button 
                onClick={handleCheckout}
                disabled={loading || (paymentMethod === 'CASH' && cashGiven < totalAkhir)}
                className="flex-[2] py-3 px-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Konfirmasi Pembayaran"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && lastTransaction && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-8 shadow-2xl text-center">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Receipt className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            
            <h2 className="text-2xl font-black mb-2 text-gray-900 dark:text-white">Transaksi Sukses!</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Pembayaran telah berhasil diproses.</p>
            
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-8">
              <div className="flex justify-between text-sm mb-2 text-gray-600 dark:text-gray-400">
                <span>Total Tagihan</span>
                <span className="font-bold text-gray-900 dark:text-white">Rp {lastTransaction.total.toLocaleString("id-ID")}</span>
              </div>
              {lastTransaction.method === 'CASH' && (
                <>
                  <div className="flex justify-between text-sm mb-2 text-gray-600 dark:text-gray-400">
                    <span>Tunai Diterima</span>
                    <span className="font-bold text-gray-900 dark:text-white">Rp {cashGiven.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-200 dark:border-gray-700 font-bold">
                    <span className="text-indigo-600 dark:text-indigo-400">Kembalian</span>
                    <span className="text-emerald-600 dark:text-emerald-400">Rp {Math.max(0, cashGiven - lastTransaction.total).toLocaleString("id-ID")}</span>
                  </div>
                </>
              )}
              {lastTransaction.method !== 'CASH' && (
                 <div className="flex justify-between text-sm border-t border-gray-200 dark:border-gray-700 pt-2 font-bold text-gray-600 dark:text-gray-400">
                   <span>Metode</span>
                   <span>{lastTransaction.method}</span>
                 </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setTimeout(() => window.print(), 100);
                }}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-800/60 transition flex items-center justify-center gap-2"
              >
                <Receipt className="w-5 h-5" /> Print
              </button>
              <button 
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Tampilan Utama POS */}
      <div className="flex h-screen w-full bg-slate-50 dark:bg-gray-950 flex-col md:flex-row overflow-hidden transition-colors">
        {/* Kiri: Daftar Produk */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Header POS */}
          <header className="flex h-16 items-center justify-between bg-white dark:bg-gray-900 px-6 border-b border-gray-200 dark:border-gray-800 transition-colors">
            <div className="flex items-center gap-4">
              {role === "ADMIN" && (
                <Link href="/dashboard" className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              )}
              <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                <Receipt className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                Sistem POS
              </h1>
            </div>
            
            <div className="flex-1 max-w-md ml-8">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="text"
                  className="block w-full rounded-full border-0 py-2 pl-10 pr-4 text-black dark:text-white bg-white dark:bg-gray-800 ring-1 ring-inset ring-gray-300 dark:ring-gray-700 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-bold focus:bg-indigo-50 dark:focus:bg-indigo-900/20 transition-colors outline-none"
                  placeholder="Cari produk..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Dark mode toggle di POS */}
            <button
              type="button"
              onClick={toggleDark}
              className="ml-4 p-2 text-gray-400 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              title={isDark ? "Mode Terang" : "Mode Gelap"}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </header>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-gray-950 transition-colors pb-24 md:pb-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
              {filteredProducts.map(product => (
                <div 
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={`flex flex-col rounded-2xl border p-4 shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-md 
                    ${product.stock > 0 
                      ? "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-700" 
                      : "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60 cursor-not-allowed"
                    }
                  `}
                >
                  <div className="flex-1">
                    <span className="inline-flex rounded-lg bg-indigo-50 dark:bg-indigo-900/40 px-2 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
                      {product.category.name}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2">{product.name}</h3>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                      Rp {product.price.toLocaleString("id-ID")}
                    </p>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Stok: <span className={product.stock === 0 ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-white"}>{product.stock}</span>
                    </p>
                  </div>
                </div>
              ))}
              {filteredProducts.length === 0 && (
                <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">
                  Produk tidak ditemukan.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile View Cart Floating Button */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 z-40 transition-colors">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between font-bold"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-indigo-600">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <span className="text-left">
                <div className="text-xs text-indigo-200">Total Belanja</div>
                <div className="text-lg">Rp {totalAkhir.toLocaleString("id-ID")}</div>
              </span>
            </div>
            <div className="flex items-center gap-1 text-indigo-100">
              Lihat Keranjang <ChevronUp className="w-5 h-5" />
            </div>
          </button>
        </div>

        {/* Backdrop for Mobile Cart */}
        {isCartOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            onClick={() => setIsCartOpen(false)}
          />
        )}

        {/* Kanan: Keranjang Belanja */}
        <div className={`
          w-full md:w-[450px] lg:w-[480px] xl:w-[500px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl md:shadow-xl z-50 transition-transform duration-300 ease-in-out
          fixed md:relative inset-y-0 right-0 ${isCartOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"}
        `}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-gray-700 dark:text-gray-300" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Keranjang</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCartOpen(false)}
                className="md:hidden p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="hidden md:flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 px-2 py-1.5 rounded-lg transition-colors font-medium"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
          </div>

        {/* Current User Info */}
        <div className="px-6 py-3 bg-indigo-600/5 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between">
          <div className="text-sm text-indigo-900 dark:text-indigo-300">
            <span className="opacity-70">Kasir:</span> <span className="font-semibold">{cashierName}</span>
          </div>
          <div className="text-xs py-1 px-2 bg-white dark:bg-gray-800 rounded-full text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-700 shadow-sm">
            #{cashierId}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 space-y-4">
              <ShoppingCart className="h-12 w-12 opacity-20" />
              <p className="text-sm font-medium">Keranjang belum terisi</p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex gap-4 p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-indigo-100 dark:hover:border-indigo-800 transition-colors shadow-sm">
                <div className="flex-1 flex flex-col justify-between">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2">{item.name}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Rp {item.price.toLocaleString("id-ID")} x {item.quantity}</p>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-300 p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-md p-1 border border-gray-200 dark:border-gray-700">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300 shadow-sm">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center text-gray-900 dark:text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300 shadow-sm">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Section & Discount Tax */}
        <div className="p-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          
          <div className="flex gap-4 mb-4">
            <button onClick={() => setShowHoldModal(true)} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 py-2.5 text-sm font-bold hover:bg-orange-200 dark:hover:bg-orange-800/40 transition-colors">
              <Clock className="w-4 h-4" /> Buka Tunda
            </button>
            <button onClick={handleHoldCart} disabled={cart.length === 0} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 py-2.5 text-sm font-bold hover:bg-blue-200 dark:hover:bg-blue-800/40 transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> Simpan Tunda
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Diskon (%)</label>
              <div className="relative">
                <Percent className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input type="number" min="0" max="100" value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 text-black dark:text-white border-gray-200 dark:border-gray-700 border rounded-lg text-sm font-bold focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-indigo-50 dark:focus:bg-indigo-900/20 transition-colors outline-none" placeholder="0" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Pajak PPN (%)</label>
              <div className="relative">
                <Percent className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input type="number" min="0" max="100" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 text-black dark:text-white border-gray-200 dark:border-gray-700 border rounded-lg text-sm font-bold focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-indigo-50 dark:focus:bg-indigo-900/20 transition-colors outline-none" placeholder="0" />
              </div>
            </div>
          </div>

          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between text-gray-500 dark:text-gray-400">
              <p>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} item)</p>
              <p className="font-medium text-gray-900 dark:text-white">Rp {subtotalCart.toLocaleString("id-ID")}</p>
            </div>
            {discountPct > 0 && (
              <div className="flex justify-between text-green-600 dark:text-green-400">
                <p>Diskon ({discountPct}%)</p>
                <p>- Rp {discountRp.toLocaleString("id-ID")}</p>
              </div>
            )}
            {taxPct > 0 && (
              <div className="flex justify-between text-red-600 dark:text-red-400">
                <p>Pajak ({taxPct}%)</p>
                <p>+ Rp {taxRp.toLocaleString("id-ID")}</p>
              </div>
            )}
            
            <div className="flex justify-between items-center text-lg font-black text-gray-900 dark:text-white border-t border-dashed border-gray-200 dark:border-gray-700 pt-3 mt-2">
              <p>Total Bayar</p>
              <p className="text-indigo-600 dark:text-indigo-400">Rp {totalAkhir.toLocaleString("id-ID")}</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 block">Nama Pelanggan (Opsional)</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full px-3 py-2 mb-4 bg-white dark:bg-gray-800 text-black dark:text-white border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-indigo-50 dark:focus:bg-indigo-900/20 transition-colors outline-none"
            />
            
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 block">Nama Sales (Opsional)</label>
            <input
              type="text"
              value={salesName}
              onChange={(e) => setSalesName(e.target.value)}
              placeholder="Contoh: Andi Sales"
              className="w-full px-3 py-2 mb-4 bg-white dark:bg-gray-800 text-black dark:text-white border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-indigo-50 dark:focus:bg-indigo-900/20 transition-colors outline-none"
            />

            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Metode Pembayaran</label>
            <div className="grid grid-cols-3 gap-2">
              <label className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold transition-all ${paymentMethod === 'CASH' ? 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-indigo-300' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                <input type="radio" className="hidden" name="payment" value="CASH" checked={paymentMethod === 'CASH'} onChange={(e) => setPaymentMethod(e.target.value)} />
                Tunai
              </label>
              <label className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold transition-all ${paymentMethod === 'EDC / DEBIT' ? 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-indigo-300' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                <input type="radio" className="hidden" name="payment" value="EDC / DEBIT" checked={paymentMethod === 'EDC / DEBIT'} onChange={(e) => setPaymentMethod(e.target.value)} />
                EDC
              </label>
              <label className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold transition-all ${paymentMethod === 'QRIS' ? 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-indigo-300' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                <input type="radio" className="hidden" name="payment" value="QRIS" checked={paymentMethod === 'QRIS'} onChange={(e) => setPaymentMethod(e.target.value)} />
                QRIS
              </label>
            </div>
          </div>

          <button
            onClick={openCalculator}
            disabled={cart.length === 0}
            className="w-full rounded-xl bg-indigo-600 px-4 py-4 text-base font-bold text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 transition-all hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:shadow-none active:scale-[0.98]"
          >
            Proses Pembayaran
          </button>
        </div>
      </div>
      </div>
    </>
  );
}
