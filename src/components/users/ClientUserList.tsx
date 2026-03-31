"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2, Shield, User, Package } from "lucide-react";
import { createUser, updateUser, deleteUser } from "@/app/actions/user";

type UserData = {
  id: number;
  name: string;
  username: string;
  role: string;
  createdAt: Date;
};

export default function ClientUserList({ initialUsers }: { initialUsers: UserData[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CASHIER");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleOpenModal = (user?: UserData) => {
    if (user) {
      setEditingId(user.id);
      setName(user.name);
      setUsername(user.username);
      setPassword(""); // jangan tampilkan password lama
      setRole(user.role);
    } else {
      setEditingId(null);
      setName("");
      setUsername("");
      setPassword("");
      setRole("CASHIER");
    }
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    if (!editingId && !password) {
      setErrorMsg("Password wajib diisi untuk pengguna baru.");
      setLoading(false);
      return;
    }

    const payload = { name, username, password, role };
    let res;

    if (editingId) {
      res = await updateUser(editingId, payload);
    } else {
      res = await createUser(payload);
    }

    if (res?.error) {
      setErrorMsg(res.error);
    } else {
      handleCloseModal();
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus pengguna ini? Hal ini tidak dapat dibatalkan.")) {
      const res = await deleteUser(id);
      if (res?.error) {
        alert(res.error);
      }
    }
  };

  return (
    <>
      <div className="mt-4 sm:flex sm:items-center sm:justify-between">
        <div className="mt-4 sm:mt-0 sm:ml-auto">
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Karyawan
          </button>
        </div>
      </div>

      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5 dark:ring-gray-700 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">
                      Nama Pemilik
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Login Username
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Izin / Role
                    </th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                  {initialUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Belum ada data Pengguna.
                      </td>
                    </tr>
                  ) : (
                    initialUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6">
                           <div className="flex items-center">
                            {u.role === "ADMIN" ? (
                               <Shield className="h-5 w-5 text-indigo-500 dark:text-indigo-400 mr-2" />
                            ) : u.role === "INVENTORY" ? (
                               <Package className="h-5 w-5 text-amber-500 dark:text-amber-400 mr-2" />
                            ) : (
                               <User className="h-5 w-5 text-gray-400 dark:text-gray-500 mr-2" />
                            )}
                            {u.name}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {u.username}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-bold ring-1 ring-inset ${u.role === "ADMIN" ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 ring-indigo-600/20 dark:ring-indigo-400/20" : u.role === "INVENTORY" ? "bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 ring-amber-600/20 dark:ring-amber-400/20" : "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 ring-gray-500/10 dark:ring-gray-600/30"}`}>
                            {u.role === "ADMIN" ? "Administrator" : u.role === "INVENTORY" ? "Staf Gudang" : "Kasir"}
                          </span>
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <button
                            onClick={() => handleOpenModal(u)}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200 mr-4 transition-colors"
                          >
                            <Edit2 className="h-4 w-4 inline" />
                          </button>
                          {u.role !== "ADMIN" && (
                            <button
                              onClick={() => handleDelete(u.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-200 transition-colors"
                            >
                              <Trash2 className="h-4 w-4 inline" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {editingId ? "Edit Pengguna" : "Daftarkan Pengguna Baru"}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && <p className="text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg border border-red-100 dark:border-red-800">{errorMsg}</p>}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username Login</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                  placeholder="Hanya huruf kecil tanpa spasi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password Login
                  {editingId && <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-normal block">(Kosongkan jika tidak ingin ganti sandi)</span>}
                </label>
                <input
                  type={editingId ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipe Akses (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-black dark:text-white bg-white dark:bg-gray-800 font-semibold"
                >
                  <option value="CASHIER">Kasir Biasa (Cashier)</option>
                  <option value="INVENTORY">Staf Gudang (Inventory)</option>
                  <option value="ADMIN">Manajer/Admin Tertinggi (Admin)</option>
                </select>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors focus:ring-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                >
                  {loading ? "Menyimpan..." : "Simpan Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
