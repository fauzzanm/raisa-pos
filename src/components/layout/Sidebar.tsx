"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { LayoutDashboard, Package, Tags, Users, FileText, Settings, Store, X } from "lucide-react";
import { useSidebar } from "@/components/providers/SidebarProvider";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Produk", href: "/products", icon: Package },
  { name: "Kategori", href: "/categories", icon: Tags },
  { name: "Pengguna", href: "/users", icon: Users },
  { name: "Laporan", href: "/reports", icon: FileText },
  { name: "Mode Kasir", href: "/pos", icon: Store },
  { name: "Pengaturan", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isOpen, setIsOpen } = useSidebar();
  const [storeName, setStoreName] = useState("Retail POS");
  const { data: session } = useSession();

  const userRole = session?.user?.role || "CASHIER";

  const filteredNavigation = navigation.filter((item) => {
    if (userRole === "ADMIN") return true; 

    if (userRole === "INVENTORY") {
      return item.name === "Produk" || item.name === "Kategori";
    }

    if (userRole === "CASHIER") {
      // Kasir idealnya hanya butuh Mode Kasir, tapi kita biarkan kasir bisa ke Dashboard/POS dsb sesuai desain saat ini, 
      // yang penting INVENTORY khusus di Produk & Kategori.
      return item.name === "Mode Kasir"; 
    }
    
    return false;
  });

  useEffect(() => {
    const loadStoreName = () => {
      if (typeof window !== "undefined") {
        setStoreName(localStorage.getItem("pos_storeName") || "Retail POS");
      }
    };
    loadStoreName();
    
    // Listen for custom event from settings page to update reactively
    window.addEventListener("settingsUpdated", loadStoreName);
    return () => window.removeEventListener("settingsUpdated", loadStoreName);
  }, []);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r border-gray-100 dark:border-gray-800/50 bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl shadow-2xl lg:shadow-[4px_0_24px_rgba(0,0,0,0.02)] lg:static transform transition-all duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex justify-between items-center h-16 shrink-0 px-6">
          <div className="flex items-center">
            <Store className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            <span className="ml-3 text-xl font-bold tracking-tight text-gray-900 dark:text-white truncate max-w-[150px]">
              {storeName}
            </span>
          </div>
          <button 
            type="button" 
            className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            onClick={() => setIsOpen(false)}
          >
            <span className="sr-only">Tutup sidebar</span>
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto px-4 pt-6">
        <div className="space-y-1">
          {filteredNavigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  group flex items-center rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-300 active:scale-[0.98]
                  ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-50 to-indigo-100/50 dark:from-indigo-900/40 dark:to-indigo-800/20 text-indigo-700 dark:text-indigo-300 shadow-sm ring-1 ring-indigo-100 dark:ring-indigo-800/30"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-100"
                  }
                `}
              >
                <item.icon
                  className={`
                    mr-3 h-5 w-5 shrink-0 transition-colors duration-200
                    ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-300"}
                  `}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="p-4 border-t border-gray-100/80 dark:border-gray-800/80">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-900 p-4 ring-1 ring-indigo-50 dark:ring-indigo-900/30 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-xs ring-2 ring-white dark:ring-gray-900">
                {session?.user?.name ? session.user.name.slice(0, 2).toUpperCase() : "AD"}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[120px]">
                {session?.user?.name || "Memuat..."}
              </p>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 font-semibold">
                {userRole === "ADMIN" ? "Administrator" : userRole === "INVENTORY" ? "Staf Gudang" : "Kasir"}
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
