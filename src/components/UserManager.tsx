import React, { useState, useEffect, useMemo } from 'react';
import { User } from '../types';
import { 
  fetchUsersFromDb, 
  saveUserToDb, 
  deleteUserFromDb,
  isSupabaseConfigured
} from '../lib/supabase';
import { 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  Users, 
  RefreshCw, 
  Search,
  UserCheck,
  ShieldAlert
} from 'lucide-react';

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form States
  const [name, setName] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Load Users from Database/Sandbox
  const loadUsersData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchUsersFromDb();
      setUsers(data);
    } catch (e: any) {
      setErrorMessage('Gagal memuat daftar pengguna: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsersData();
  }, []);

  // Filtered users for search feature
  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return users;
    return users.filter(user => 
      user.name.toLowerCase().includes(q) || 
      user.username.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  // Handle Form Submission (Add User)
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Basic frontend validations
    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password;

    if (!cleanName) {
      setErrorMessage('Nama Lengkap tidak boleh kosong.');
      return;
    }
    if (!cleanUsername) {
      setErrorMessage('Username tidak boleh kosong.');
      return;
    }
    if (cleanUsername.includes(' ')) {
      setErrorMessage('Username tidak boleh mengandung spasi.');
      return;
    }
    if (!cleanPassword) {
      setErrorMessage('Password tidak boleh kosong.');
      return;
    }
    if (cleanPassword.length < 4) {
      setErrorMessage('Password minimal harus 4 karakter.');
      return;
    }

    setSaving(true);
    try {
      await saveUserToDb({
        name: cleanName,
        username: cleanUsername,
        password: cleanPassword
      });

      setSuccessMessage(`User "${cleanName}" (@${cleanUsername}) berhasil disimpan!`);
      
      // Reset Form fields
      setName('');
      setUsername('');
      setPassword('');
      
      // Reload Table
      await loadUsersData();
    } catch (e: any) {
      setErrorMessage(e.message || 'Gagal menyimpan user ke database.');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete User
  const handleDeleteUser = async (user: User) => {
    if (!user.username) return;
    
    // Prevent deleting admin in sandbox/production for demo purposes unless user confirms
    if (user.username === 'admin') {
      alert('Untuk menjaga keamanan sistem demo, user "admin" utama tidak disarankan untuk dihapus.');
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus user "${user.name}" (@${user.username})?`)) {
      setErrorMessage(null);
      setSuccessMessage(null);
      try {
        const idToDelete = user.id || user.username;
        const success = await deleteUserFromDb(idToDelete);
        if (success) {
          setSuccessMessage(`User "${user.name}" berhasil dihapus.`);
          await loadUsersData();
        } else {
          setErrorMessage('Gagal menghapus user dari database.');
        }
      } catch (e: any) {
        setErrorMessage('Gagal menghapus user: ' + e.message);
      }
    }
  };

  // Beautiful Indonesian Date Formatter
  const formatReadableDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const day = date.getDate();
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${day} ${month} ${year}, ${hours}:${minutes}`;
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div id="users-section" className="space-y-6">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Manajemen Pengguna (User)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola akun administrator dan operator SIA PT. Jayapura Transport
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isSupabaseConfigured ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <UserCheck className="w-3.5 h-3.5" />
              Koneksi database aktif
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <AlertCircle className="w-3.5 h-3.5" />
              Mode Sandbox Offline
            </div>
          )}
        </div>
      </div>

      {/* Success & Error alerts */}
      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Form 'Tambah User Baru' */}
        <div className="lg:sticky lg:top-6 self-start space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Plus className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-sm">Tambah User Baru</h3>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              {/* Nama Lengkap Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-white font-semibold text-slate-800"
                  required
                  disabled={saving}
                />
              </div>

              {/* Username Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono">@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="budisantoso"
                    className="w-full text-xs p-2.5 pl-7 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-white font-mono text-slate-800"
                    required
                    disabled={saving}
                  />
                </div>
                <p className="text-[9px] text-slate-400 mt-1 font-sans">
                  Gunakan huruf kecil tanpa spasi. Harus unik di sistem.
                </p>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-white font-mono text-slate-800"
                  required
                  disabled={saving}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving}
                className={`w-full py-2.5 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition-colors ${
                  saving ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'
                }`}
              >
                {saving ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Simpan User</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Daftar User (Scrollable Table Area) */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm lg:col-span-2 flex flex-col max-h-[calc(100vh-150px)] overflow-hidden">
          
          {/* Sticky Header with Search & Refresh */}
          <div className="sticky top-0 bg-white z-10 p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-sm">Daftar User Terdaftar</h3>
            </div>
            
            <div className="flex items-center gap-2.5">
              {/* Search input to polish table experience */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari user..."
                  className="bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 text-slate-800 w-36 sm:w-48 font-medium"
                />
              </div>

              {/* Manual Refresh Button */}
              <button
                onClick={loadUsersData}
                disabled={loading}
                className="p-2 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-700 transition-colors bg-white cursor-pointer shadow-2xs"
                title="Muat Ulang Data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Scrollable List Table Area */}
          <div className="overflow-y-auto flex-1 p-6">
            {loading ? (
              <div className="py-24 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span>Menghubungi Database...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-24 text-center text-xs font-semibold text-slate-400">
                {searchQuery.trim() ? (
                  `Tidak ada user yang cocok dengan "${searchQuery}"`
                ) : (
                  'Belum ada user yang terdaftar.'
                )}
              </div>
            ) : (
              <div className="border border-slate-150 rounded-xl overflow-hidden shadow-2xs bg-white">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-150">
                      <th className="py-3 px-4">Nama Lengkap</th>
                      <th className="py-3 px-4">Username</th>
                      <th className="py-3 px-4">Tanggal Dibuat</th>
                      <th className="py-3 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredUsers.map((user) => (
                      <tr key={user.id || user.username} className="hover:bg-slate-50/50 transition-colors">
                        {/* Name Cell */}
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          {user.name}
                        </td>
                        
                        {/* Username Cell */}
                        <td className="py-3.5 px-4 font-mono text-indigo-600 font-bold">
                          @{user.username}
                        </td>
                        
                        {/* Date Created Cell */}
                        <td className="py-3.5 px-4 text-slate-500 font-medium font-mono text-[11px]">
                          {formatReadableDate(user.created_at)}
                        </td>
                        
                        {/* Actions Cell */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Pengguna"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Sticky Total Count Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
            <span>Total Pengguna:</span>
            <span className="text-slate-800">{filteredUsers.length} orang</span>
          </div>

        </div>
      </div>
    </div>
  );
}
