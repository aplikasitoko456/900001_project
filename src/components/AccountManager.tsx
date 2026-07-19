import React, { useState, useEffect, useMemo } from 'react';
import { Account } from '../types';
import { 
  fetchAccountsFromDb, 
  saveAccountToDb, 
  deleteAccountFromDb
} from '../lib/supabase';
import { 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  Layers, 
  RefreshCw, 
  HelpCircle,
  FileSpreadsheet,
  ChevronDown
} from 'lucide-react';

interface AccountManagerProps {
  onAccountChange?: () => void;
}

export default function AccountManager({ onAccountChange }: AccountManagerProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // New Account Form States
  const [newCode, setNewCode] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [newMainCategory, setNewMainCategory] = useState<string>('Aktiva');
  const [newSubCategory, setNewSubCategory] = useState<string>('Aktiva Lancar');
  const [newAccountType, setNewAccountType] = useState<string>('');
  const [newNormalBalance, setNewNormalBalance] = useState<'Debit' | 'Kredit'>('Debit');

  const [showTypeDropdown, setShowTypeDropdown] = useState<boolean>(false);

  // Dynamic Options based on Supabase accounts list
  const finalMainCategories = useMemo(() => {
    const mainCategoriesFromDb = Array.from(new Set(accounts.map(a => a.main_category).filter(Boolean))) as string[];
    return mainCategoriesFromDb.length > 0 ? mainCategoriesFromDb : ['Aktiva', 'Pasiva', 'Pendapatan', 'Beban'];
  }, [accounts]);

  const finalSubCategories = useMemo(() => {
    const subCategoriesFromDb = Array.from(new Set(
      accounts
        .filter(a => a.main_category === newMainCategory)
        .map(a => a.sub_category)
        .filter(Boolean)
    )) as string[];
    if (subCategoriesFromDb.length > 0) return subCategoriesFromDb;

    return (
      newMainCategory === 'Aktiva' ? ['Aktiva Lancar', 'Aktiva Tetap'] :
      newMainCategory === 'Pasiva' ? ['Kewajiban', 'Ekuitas'] :
      newMainCategory === 'Pendapatan' ? ['Pendapatan Jasa'] :
      newMainCategory === 'Beban' ? ['Beban Operasional'] : []
    );
  }, [accounts, newMainCategory]);

  const distinctAccountTypes = useMemo(() => {
    // Filter accounts where sub_category = newSubCategory
    const matchingAccounts = accounts.filter(a => a.sub_category === newSubCategory);
    const typesFromDb = Array.from(new Set(matchingAccounts.map(a => a.account_type).filter(Boolean))) as string[];
    if (typesFromDb.length > 0) return typesFromDb.sort();

    // Comprehensive Fallbacks mapped exactly by sub_category
    const fallbackMap: Record<string, string[]> = {
      'Aktiva Lancar': [
        'Kas', 'Bank', 'Kas dan Setara Kas', 'Piutang Usaha - Pihak Ketiga', 
        'Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa', 'Piutang Lainnya - Pihak Ketiga', 
        'Piutang Lainnya - Pihak yang Mempunyai Hubungan Istimewa', 'Cadangan Piutang Tak Tertagih', 
        'Persediaan', 'Beban Dibayar di Muka', 'Uang Muka', 'Pajak Dibayar di Muka', 'Aset lancar lainnya'
      ],
      'Aktiva Tetap': [
        'Tanah dan Bangunan', 'Armada Truk', 'Akumulasi Penyusutan', 'Aset Tetap Lainnya', 
        'Akumulasi Penyusutan Aset Tetap Lainnya'
      ],
      'Kewajiban': [
        'Utang Usaha - Pihak Ketiga', 'Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa', 
        'Utang Bunga', 'Utang Pajak', 'Utang Dividen', 'Beban yang Masih Harus Dibayar', 
        'Utang Bank Jangka Pendek', 'Utang Jangka Panjang yang Jatuh Tempo dalam Satu Tahun', 
        'Uang Muka', 'Liabilitas Jangka Pendek Lainnya', 'Utang Bank Jangka Panjang', 
        'Utang Jangka Panjang-Pihak Ketiga', 'Utang Jangka Panjang - Pihak yang Mempunyai Hubungan Istimewa', 
        'Liabilitas Pajak Tangguhan', 'Liabilitas Jangka Panjang Lainnya'
      ],
      'Ekuitas': [
        'Modal Saham', 'Tambahan Modal Disetor', 'Laba Ditahan', 'Saldo Laba Tahun Berjalan', 'Ekuitas Lainnya'
      ],
      'Pendapatan': [
        'Pendapatan', 'Pendapatan Jasa', 'Pendapatan Bunga'
      ],
      'Pendapatan Jasa': [
        'Pendapatan', 'Pendapatan Jasa'
      ],
      'Beban': [
        'Beban Solar', 'Beban Uang Jalan', 'Beban Perbaikan', 'Beban Gaji', 'Beban Penyusutan', 
        'Beban Umum', 'Beban Bank', 'Beban Transportasi', 'Beban Penyusutan dan Amortisasi', 
        'Beban Sewa', 'Beban Bunga', 'Beban Sehubungan dengan Jasa', 'Beban Piutang Tidak Tertagih', 
        'Beban Pemasaran atau Promosi', 'Beban Entertainment', 'Beban Umum dan Administrasi', 'Beban Usaha Lainnya'
      ],
      'Beban Operasional': [
        'Beban Solar', 'Beban Uang Jalan', 'Beban Perbaikan', 'Beban Gaji', 'Beban Penyusutan', 
        'Beban Umum', 'Beban Bank', 'Beban Transportasi', 'Beban Penyusutan dan Amortisasi', 
        'Beban Sewa', 'Beban Bunga', 'Beban Sehubungan dengan Jasa', 'Beban Piutang Tidak Tertagih', 
        'Beban Pemasaran atau Promosi', 'Beban Entertainment', 'Beban Umum dan Administrasi', 'Beban Usaha Lainnya'
      ]
    };

    return (fallbackMap[newSubCategory] || []).sort();
  }, [accounts, newSubCategory]);

  const filteredAccountTypes = useMemo(() => {
    const query = newAccountType.toLowerCase();
    return distinctAccountTypes.filter(type => type.toLowerCase().includes(query));
  }, [distinctAccountTypes, newAccountType]);

  // Load Accounts
  const loadAccountsData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchAccountsFromDb();
      setAccounts(data);
    } catch (e: any) {
      setErrorMessage('Gagal memuat daftar akun: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccountsData();
  }, []);

  // Update sub-category & balance defaults based on main category selection dynamically
  useEffect(() => {
    if (accounts.length === 0) return;
    const subCats = Array.from(new Set(
      accounts
        .filter(a => a.main_category === newMainCategory)
        .map(a => a.sub_category)
        .filter(Boolean)
    ));
    const defaultSub = subCats[0] || (
      newMainCategory === 'Aktiva' ? 'Aktiva Lancar' :
      newMainCategory === 'Pasiva' ? 'Kewajiban' :
      newMainCategory === 'Pendapatan' ? 'Pendapatan Jasa' :
      newMainCategory === 'Beban' ? 'Beban Operasional' : ''
    );
    setNewSubCategory(defaultSub);

    if (newMainCategory === 'Aktiva' || newMainCategory === 'Beban') {
      setNewNormalBalance('Debit');
    } else {
      setNewNormalBalance('Kredit');
    }
  }, [newMainCategory, accounts]);

  // Reset Nama Akun state to empty whenever sub_category is changed
  useEffect(() => {
    setNewAccountType('');
  }, [newSubCategory]);

  // Create new Account
  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!newCode.trim() || !newName.trim() || !newAccountType.trim()) {
      setErrorMessage('Kode Sub Akun, Nama Akun, dan Nama Sub-Akun wajib diisi.');
      return;
    }

    // Validasi format kode akun (misal: 1001-03 atau 5101-02)
    const codePattern = /^\d{4}-\d{2}$/;
    if (!codePattern.test(newCode.trim())) {
      setErrorMessage('Format Kode Akun wajib berbentuk XXXX-XX (Contoh: 1001-03)');
      return;
    }

    // Periksa duplikasi
    const duplicate = accounts.some(a => a.account_code === newCode.trim());
    if (duplicate) {
      setErrorMessage(`Kode akun ${newCode.trim()} sudah digunakan.`);
      return;
    }

    try {
      const payload = {
        account_code: newCode.trim(),
        main_category: newMainCategory,
        sub_category: newSubCategory,
        account_type: newAccountType,
        account_name: newName.trim(),
        normal_balance: newNormalBalance,
      };

      await saveAccountToDb(payload);
      setSuccessMessage(`Akun baru "${newName.trim()}" berhasil disimpan ke database!`);
      
      // Reset Form
      setNewCode('');
      setNewName('');
      
      // Reload list
      await loadAccountsData();
      if (onAccountChange) onAccountChange();
    } catch (err: any) {
      setErrorMessage('Gagal menyimpan akun: ' + err.message);
    }
  };

  // Delete account
  const handleDeleteAccount = async (code: string, name: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus akun "${name}" (${code}) dari database?`)) {
      setErrorMessage(null);
      setSuccessMessage(null);
      try {
        await deleteAccountFromDb(code);
        setSuccessMessage(`Akun ${code} berhasil dihapus.`);
        await loadAccountsData();
        if (onAccountChange) onAccountChange();
      } catch (err: any) {
        setErrorMessage('Gagal menghapus akun: ' + err.message);
      }
    }
  };

  // Group accounts by main_category
  const categories = ['Aktiva', 'Pasiva', 'Pendapatan', 'Beban'];

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Daftar Akun</h2>
        <p className="text-slate-500 text-sm">
          Kelola data akun tingkat hierarki untuk PT. Jayapura Transport dengan standar SAK.
        </p>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Section layout: Add Account Form (Left) & Accounts List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Form */}
        <div className="lg:sticky lg:top-6 self-start space-y-6">
          {/* Add Account form */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Plus className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-800 text-sm">Tambah Akun Baru</h3>
            </div>

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Kategori</label>
                <select
                  value={newMainCategory}
                  onChange={(e) => setNewMainCategory(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 bg-white font-medium"
                >
                  {finalMainCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Sub-Kategori</label>
                <select
                  value={newSubCategory}
                  onChange={(e) => setNewSubCategory(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-hidden bg-white"
                >
                  {finalSubCategories.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Akun</label>
                <div className="relative">
                  <input
                    type="text"
                    value={newAccountType}
                    onChange={(e) => {
                      setNewAccountType(e.target.value);
                      setShowTypeDropdown(true);
                    }}
                    onFocus={() => setShowTypeDropdown(true)}
                    placeholder="Pilih atau ketik nama akun..."
                    className="w-full text-xs p-2 pr-8 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 bg-white font-medium"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  
                  {showTypeDropdown && (
                    <>
                      {/* Invisible click-away backdrop */}
                      <div className="fixed inset-0 z-10" onClick={() => setShowTypeDropdown(false)} />
                      
                      <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {newAccountType.trim() !== '' && !distinctAccountTypes.some(t => t.toLowerCase() === newAccountType.toLowerCase()) && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowTypeDropdown(false);
                            }}
                            className="w-full text-left text-xs px-3 py-2 bg-indigo-50 text-indigo-700 font-semibold border-b border-indigo-100 flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>Gunakan nilai baru: "{newAccountType}"</span>
                          </button>
                        )}

                        {filteredAccountTypes.length > 0 ? (
                          filteredAccountTypes.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                setNewAccountType(type);
                                setShowTypeDropdown(false);
                              }}
                              className="w-full text-left text-xs px-3 py-2 hover:bg-slate-50 text-slate-700 font-medium border-b border-slate-50 last:border-none flex items-center justify-between"
                            >
                              <span>{type}</span>
                              {newAccountType === type && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                            </button>
                          ))
                        ) : (
                          newAccountType.trim() === '' && (
                            <div className="p-2 text-[10px] text-slate-400 bg-slate-50 italic">
                              Tidak ada daftar akun. Mulai mengetik...
                            </div>
                          )
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Kode Sub Akun (Format: XXXX-XX)</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Misal: 1002-03"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 font-mono"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1 font-sans">
                  Harus unik. Gunakan akhiran -0X untuk level detail sub akun.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Sub-Akun</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Misal: Bank Mandiri Cabang Jayapura"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Saldo Normal SAK</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="normal_balance"
                      checked={newNormalBalance === 'Debit'}
                      onChange={() => setNewNormalBalance('Debit')}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Debit</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="normal_balance"
                      checked={newNormalBalance === 'Kredit'}
                      onChange={() => setNewNormalBalance('Kredit')}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Kredit</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                + Simpan Akun
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Chart of Accounts hierarchical representation */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm lg:col-span-2 flex flex-col max-h-[calc(100vh-150px)] overflow-hidden">
          {/* Sticky Header */}
          <div className="sticky top-0 bg-white z-10 px-6 pt-6 pb-3 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-800 text-sm">Bagan Akun Terdaftar (Hierarki SAK)</h3>
            </div>
            <button
              onClick={loadAccountsData}
              className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-700 transition-colors bg-white border border-slate-200"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable List Area */}
          <div className="overflow-y-auto p-6 space-y-6 flex-1">
            {loading ? (
              <div className="py-20 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span>Menghubungi Database...</span>
              </div>
            ) : (
              <div className="space-y-6">
                 {categories.map((category) => {
                  const catAccounts = accounts.filter(a => a.main_category === category);
                  if (catAccounts.length === 0) return null;

                  // Group by sub_category and sort by min account code
                  const subCats = (Array.from(new Set(catAccounts.map(a => a.sub_category).filter(Boolean))) as string[])
                    .sort((a, b) => {
                      const getMinCode = (sub: string) => {
                        const codes = catAccounts.filter(acc => acc.sub_category === sub).map(acc => {
                          const num = acc.account_code ? parseInt(acc.account_code.replace('-', ''), 10) : 99999999;
                          return isNaN(num) ? 99999999 : num;
                        });
                        return codes.length > 0 ? Math.min(...codes) : 99999999;
                      };
                      return getMinCode(a) - getMinCode(b);
                    });

                  return (
                    <div key={category} className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 bg-slate-50 px-2.5 py-1 rounded font-mono border-l-2 border-indigo-600">
                        {category}
                      </h4>

                      <div className="space-y-4 pl-2">
                        {subCats.map((subCat) => {
                          const subAccounts = catAccounts.filter(a => a.sub_category === subCat);
                          
                          // Group subAccounts by account_type and sort by min account code
                          const types = (Array.from(new Set(subAccounts.map(a => a.account_type).filter(Boolean))) as string[])
                            .sort((a, b) => {
                              const getMinCode = (t: string) => {
                                const codes = subAccounts.filter(acc => acc.account_type === t).map(acc => {
                                  const num = acc.account_code ? parseInt(acc.account_code.replace('-', ''), 10) : 99999999;
                                  return isNaN(num) ? 99999999 : num;
                                });
                                return codes.length > 0 ? Math.min(...codes) : 99999999;
                              };
                              return getMinCode(a) - getMinCode(b);
                            });

                          return (
                            <div key={subCat} className="space-y-2">
                              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wide block">
                                ↳ {subCat}
                              </span>

                              <div className="space-y-2 pl-4">
                                {types.map((type) => {
                                  const typeAccounts = subAccounts
                                    .filter(a => a.account_type === type)
                                    .sort((a, b) => {
                                      const codeA = a.account_code || '';
                                      const codeB = b.account_code || '';
                                      return codeA.localeCompare(codeB, undefined, { numeric: true });
                                    });
                                  return (
                                    <div key={type} className="border border-slate-100 rounded-lg p-2.5 bg-slate-50/40 space-y-1.5">
                                      <div className="flex justify-between items-center bg-slate-100/50 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600 uppercase tracking-wider font-mono">
                                        <span>Tipe: {type}</span>
                                        <span className="text-[9px] text-indigo-600 normal-case italic font-sans font-normal">
                                          (Akan diagregasikan di Neraca)
                                        </span>
                                      </div>

                                      <div className="divide-y divide-slate-100">
                                        {typeAccounts.map((acc, accIdx) => (
                                          <div key={`${acc.account_code || acc.code || ''}-${accIdx}`} className="flex justify-between items-center py-1.5 px-2 hover:bg-slate-100/30 text-xs">
                                            <div className="flex items-center gap-2.5">
                                              <span className="font-mono text-slate-500 font-bold tracking-tight bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                                                {acc.account_code}
                                              </span>
                                              <span className="font-semibold text-slate-800">{acc.account_name}</span>
                                            </div>

                                            <div className="flex items-center gap-4">
                                              <span className="text-[10px] text-slate-400 font-mono">
                                                Bal: {acc.normal_balance || acc.normalBalance}
                                              </span>
                                              
                                              {/* Prevent deleting critical seeded accounts to protect demo */}
                                              {![
                                                '1001-01', '1001-02', '1002-01', '1002-02', 
                                                '1003-01', '1201-01', '2101-01', '3101-01',
                                                '4101-01', '5101-01', '5105-01'
                                              ].includes(acc.account_code) && (
                                                <button
                                                  onClick={() => handleDeleteAccount(acc.account_code, acc.account_name)}
                                                  className="text-rose-500 hover:text-rose-700 p-0.5 rounded hover:bg-rose-50"
                                                  title="Hapus Akun"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
