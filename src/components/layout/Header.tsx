"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut, Search, Bell, Moon, Sun, Menu } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSidebar } from "@/components/providers/SidebarProvider";

export default function Header() {
  const { data: session } = useSession();
  const { isDark, toggleDark } = useTheme();
  const { toggle: toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-40 flex h-16 flex-shrink-0 items-center gap-x-4 border-b border-white/10 dark:border-white/5 bg-white/60 dark:bg-gray-950/60 backdrop-blur-xl px-4 shadow-[0_4px_30px_rgba(0,0,0,0.03)] sm:gap-x-6 sm:px-6 lg:px-8 transition-colors duration-300">
      <button
        type="button"
        className="-m-2.5 p-2.5 text-gray-700 dark:text-gray-200 lg:hidden"
        onClick={toggleSidebar}
      >
        <span className="sr-only">Buka sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200 dark:lg:bg-gray-700" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <form className="relative flex flex-1" action="#" method="GET">
          <label htmlFor="search-field" className="sr-only">
            Search
          </label>
          <Search
            className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-gray-400 dark:text-gray-500"
            aria-hidden="true"
          />
          <input
            id="search-field"
            className="block h-full w-full border-0 bg-transparent py-0 pl-8 pr-0 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-0 focus:outline-none outline-none sm:text-sm"
            placeholder="Cari transaksi, produk, atau kasir..."
            type="search"
            name="search"
          />
        </form>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleDark}
            className="-m-2.5 p-2.5 text-gray-400 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            title={isDark ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
          >
            <span className="sr-only">{isDark ? "Mode Terang" : "Mode Gelap"}</span>
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-400 dark:text-gray-400 hover:text-gray-500 dark:hover:text-gray-200 transition-colors"
          >
            <span className="sr-only">Lihat Notifikasi</span>
            <Bell className="h-6 w-6" aria-hidden="true" />
          </button>

          {/* Separator */}
          <div
            className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200 dark:lg:bg-gray-700"
            aria-hidden="true"
          />

          <div className="flex items-center gap-x-4">
            <span className="hidden lg:flex lg:items-center">
              <span
                className="ml-4 text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100"
                aria-hidden="true"
              >
                Halo, {session?.user?.name || "Admin"}
              </span>
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 active:scale-95 transition-all duration-200"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:block">Keluar</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
