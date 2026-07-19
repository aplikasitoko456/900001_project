import React, { useState, useEffect } from 'react';
import { Transaction, FixedAsset, Account, User } from './types';
import { DEFAULT_TRANSACTIONS, DEFAULT_ASSETS, DEFAULT_ACCOUNTS } from './data/accountingData';
import Dashboard from './components/Dashboard';
import JournalManager from './components/JournalManager';
import BukuBesar from './components/BukuBesar';
import ReportViewer from './components/ReportViewer';
import AssetManager from './components/AssetManager';
import AccountManager from './components/AccountManager';
import UserManager from './components/UserManager';
import LoginScreen from './components/LoginScreen';
import { 
  fetchTransactionsFromDb, 
  saveTransactionToDb, 
  resetTransactionsInDb,
  fetchAssetsFromDb,
  saveAssetToDb,
  deleteAssetFromDb,
  resetAssetsInDb,
  isSupabaseConfigured,
  updateTransactionInDb,
  fetchAccountsFromDb
} from './lib/supabase';
import { 
  TrendingUp, 
  BookOpen, 
  FileText, 
  Truck, 
  LayoutDashboard, 
  RefreshCw,
  Menu,
  X,
  Database,
  Users,
  LogOut
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('JAYAPURA_SIA_USER');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [loadingDb, setLoadingDb] = useState<boolean>(true);

  // Synchronous loading from DB abstraction (Supabase client or localStorage Sandbox)
  const loadAllData = async () => {
    setLoadingDb(true);
    try {
      const tx = await fetchTransactionsFromDb();
      setTransactions(tx);
      const ast = await fetchAssetsFromDb();
      setAssets(ast);
      const accs = await fetchAccountsFromDb();
      if (accs && accs.length > 0) {
        setAccounts(accs);
      }
    } catch (e) {
      console.error("Gagal sinkronisasi data:", e);
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleAddTransaction = async (newTx: Transaction) => {
    try {
      await saveTransactionToDb(newTx);
      await loadAllData();
    } catch (e) {
      console.error("Gagal menambahkan transaksi ke database:", e);
      throw e;
    }
  };

  const handleUpdateTransaction = async (updatedTx: Transaction) => {
    try {
      await updateTransactionInDb(updatedTx);
      await loadAllData();
    } catch (e) {
      console.error("Gagal memperbarui transaksi di database:", e);
      throw e;
    }
  };

  const handleAddAsset = async (newAsset: FixedAsset) => {
    try {
      await saveAssetToDb(newAsset);
      await loadAllData();
    } catch (e) {
      console.error("Gagal menyimpan aset tetap baru:", e);
      throw e;
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await deleteAssetFromDb(id);
      await loadAllData();
    } catch (e) {
      console.error("Gagal menghapus aset tetap:", e);
      throw e;
    }
  };

  const handleResetTransactions = async () => {
    if (window.confirm('Apakah Anda yakin ingin mengosongkan semua data transaksi keuangan dan aset tetap? Semua data yang ada akan terhapus.')) {
      try {
        await resetTransactionsInDb();
        await resetAssetsInDb();
        await loadAllData();
      } catch (e) {
        console.error("Gagal mengosongkan data keuangan:", e);
      }
    }
  };

  // Add monthly depreciation adjustment entry with customizable lines
  const handleAddDepreciationJournal = async (date: string, entries: any[], description: string) => {
    const newTx: Transaction = {
      id: '',
      date,
      description,
      reference: 'AJP Penyusutan',
      entries
    };
    await handleAddTransaction(newTx);
  };

  if (!currentUser) {
    return (
      <LoginScreen 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem('JAYAPURA_SIA_USER', JSON.stringify(user));
        }} 
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden relative">
      
      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col z-50 transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-lg tracking-tight">
              <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center text-white text-sm font-extrabold not-italic">
                JT
              </div>
              <span className="font-extrabold italic">Jayapura Transport</span>
            </div>
            
            {/* Mobile close menu button */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-widest font-bold">
            Sistem Informasi Akuntansi
          </p>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Menu Utama
          </div>
          
          <button
            onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            Ringkasan Kinerja
          </button>

          <button
            onClick={() => { setActiveTab('jurnal'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'jurnal'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-5 h-5 shrink-0" />
            Buku Jurnal Umum
          </button>

          <button
            onClick={() => { setActiveTab('buku_besar'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'buku_besar'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            Buku Besar Akun
          </button>

          <button
            onClick={() => { setActiveTab('laporan'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'laporan'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <FileText className="w-5 h-5 shrink-0" />
            Laporan Keuangan
          </button>

          <button
            onClick={() => { setActiveTab('aset'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'aset'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Truck className="w-5 h-5 shrink-0" />
            Manajemen Aset
          </button>

          <button
            onClick={() => { setActiveTab('akun'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'akun'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Database className="w-5 h-5 shrink-0 text-emerald-600" />
            Daftar Akun
          </button>

          <button
            onClick={() => { setActiveTab('users'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'users'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users className="w-5 h-5 shrink-0 text-indigo-600" />
            Manajemen User
          </button>
        </nav>

        {/* User Profile & Logout Box */}
        <div className="p-4 border-t border-slate-100 flex flex-col gap-2 bg-slate-50 mt-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 truncate">{currentUser?.name}</p>
              <p className="text-[10px] text-indigo-600 font-mono truncate">@{currentUser?.username}</p>
            </div>
          </div>
          <button
            onClick={() => {
              setCurrentUser(null);
              localStorage.removeItem('JAYAPURA_SIA_USER');
            }}
            className="w-full mt-1 py-1.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <h1 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
              <span>PT. JAYAPURA TRANSPORT</span>
              <span className="hidden sm:inline-block h-4 w-[1px] bg-slate-200" />
              <span className="hidden sm:inline text-xs text-slate-500 font-normal">
                {activeTab === 'dashboard' && 'Dasbor Ringkasan Kinerja'}
                {activeTab === 'jurnal' && 'Buku Jurnal Umum SAK'}
                {activeTab === 'buku_besar' && 'Buku Besar & Mutasi Saldo'}
                {activeTab === 'laporan' && 'Laporan Keuangan Real-Time'}
                {activeTab === 'aset' && 'Pengelolaan & Penyusutan Aset Tetap'}
                {activeTab === 'akun' && 'Kelola Bagan Akun & Koneksi Supabase'}
                {activeTab === 'users' && 'Manajemen User & Hak Akses Operator'}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md hidden lg:inline font-mono">
              SAK Indonesia v2026
            </span>
          </div>
        </header>

        {/* Dynamic Inner Panel Body */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto bg-slate-50">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'dashboard' && (
              <Dashboard 
                transactions={transactions} 
                assets={assets} 
                setActiveTab={setActiveTab} 
                accounts={accounts}
              />
            )}

            {activeTab === 'jurnal' && (
              <JournalManager 
                transactions={transactions} 
                onAddTransaction={handleAddTransaction} 
                onUpdateTransaction={handleUpdateTransaction}
                onResetTransactions={handleResetTransactions}
              />
            )}

            {activeTab === 'buku_besar' && (
              <BukuBesar 
                transactions={transactions} 
              />
            )}

            {activeTab === 'laporan' && (
              <ReportViewer 
                transactions={transactions} 
                assets={assets}
                accounts={accounts}
              />
            )}

            {activeTab === 'aset' && (
              <AssetManager 
                assets={assets} 
                transactions={transactions}
                onAddAsset={handleAddAsset} 
                onDeleteAsset={handleDeleteAsset}
                onAddDepreciationJournal={handleAddDepreciationJournal}
              />
            )}

            {activeTab === 'akun' && (
              <AccountManager 
                onAccountChange={loadAllData}
              />
            )}

            {activeTab === 'users' && (
              <UserManager />
            )}
          </div>
        </main>

        {/* Footer credits */}
        <footer className="bg-white border-t border-slate-150 py-3 px-6 text-[10px] text-slate-400 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>© 2026 PT. Jayapura Transport. Seluruh hak cipta dilindungi undang-undang.</span>
          <span className="font-mono text-[9px] uppercase tracking-wider">SIA Versi 1.4.0 • Terverifikasi SAK Indonesia</span>
        </footer>

      </div>
    </div>
  );
}
