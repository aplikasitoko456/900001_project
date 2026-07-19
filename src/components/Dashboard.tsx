import React, { useState, useMemo } from 'react';
import { Transaction, FixedAsset, Account } from '../types';
import { 
  DEFAULT_ACCOUNTS, 
  computeAccountBalance, 
  generateIncomeStatement, 
  generateBalanceSheet, 
  formatRupiah 
} from '../data/accountingData';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Truck, 
  Activity, 
  FileText, 
  Calendar, 
  Percent, 
  Building, 
  Scale, 
  ShieldAlert, 
  Award 
} from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  assets: FixedAsset[];
  setActiveTab: (tab: string) => void;
  accounts?: Account[];
}

export default function Dashboard({ transactions, assets, setActiveTab, accounts = DEFAULT_ACCOUNTS }: DashboardProps) {
  // Year Filter range: 2025 up to current year (system clock or transaction dates)
  const yearsList = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const txYears = transactions.map(tx => new Date(tx.date).getFullYear()).filter(y => !isNaN(y));
    const maxYear = Math.max(2025, currentYear, ...txYears);
    const list = [];
    for (let y = 2025; y <= maxYear; y++) {
      list.push(y);
    }
    return list;
  }, [transactions]);

  // Default selected year: current year berjalan (max of 2025 and system clock current year)
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    return Math.max(2025, new Date().getFullYear());
  });

  // Filter transactions by selected year (for income statement / current year activities)
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const year = new Date(tx.date).getFullYear();
      return year === selectedYear;
    });
  }, [transactions, selectedYear]);

  // Cumulative transactions up to selected year for Balance Sheet accounts (cumulative real accounts)
  const cumulativeTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const year = new Date(tx.date).getFullYear();
      return year <= selectedYear;
    });
  }, [transactions, selectedYear]);

  // Generate Income Statement based on filtered transactions, and Balance Sheet based on cumulative transactions
  const is = useMemo(() => generateIncomeStatement(filteredTransactions, accounts), [filteredTransactions, accounts]);
  const bs = useMemo(() => generateBalanceSheet(cumulativeTransactions, accounts, assets), [cumulativeTransactions, accounts, assets]);

  const netLainnya = useMemo(() => {
    return is.pendapatanLain.total - is.bebanLain.total;
  }, [is]);

  // Cache balances (cumulative for Balance Sheet / real accounts)
  const cashBalance = useMemo(() => computeAccountBalance('1101', cumulativeTransactions, accounts), [cumulativeTransactions, accounts]);

  // A. Piutang Usaha: "Piutang Usaha - Pihak Ketiga" or "Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa"
  const totalPiutangUsaha = useMemo(() => {
    const targetTypes = ["Piutang Usaha - Pihak Ketiga", "Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa"];
    const matchingAccounts = accounts.filter(acc => {
      const accType = acc.account_type || '';
      return targetTypes.includes(accType);
    });

    let grandTotal = 0;
    matchingAccounts.forEach(account => {
      const code = account.account_code || account.code;
      let totalDebit = 0;
      let totalCredit = 0;

      cumulativeTransactions.forEach(tx => {
        tx.entries.forEach(entry => {
          if (entry.accountCode === code) {
            totalDebit += entry.debit;
            totalCredit += entry.credit;
          }
        });
      });

      const normal = account.normal_balance || 'Debit';
      if (normal === 'Debit') {
        grandTotal += (totalDebit - totalCredit);
      } else {
        grandTotal += (totalCredit - totalDebit);
      }
    });
    return grandTotal;
  }, [cumulativeTransactions, accounts]);

  // B. Utang Usaha: "Utang Usaha - Pihak Ketiga" or "Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa"
  const totalUtangUsaha = useMemo(() => {
    const targetTypes = ["Utang Usaha - Pihak Ketiga", "Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa"];
    const matchingAccounts = accounts.filter(acc => {
      const accType = acc.account_type || '';
      return targetTypes.includes(accType);
    });

    let grandTotal = 0;
    matchingAccounts.forEach(account => {
      const code = account.account_code || account.code;
      let totalDebit = 0;
      let totalCredit = 0;

      cumulativeTransactions.forEach(tx => {
        tx.entries.forEach(entry => {
          if (entry.accountCode === code) {
            totalDebit += entry.debit;
            totalCredit += entry.credit;
          }
        });
      });

      const normal = account.normal_balance || 'Debit';
      if (normal === 'Debit') {
        grandTotal += (totalDebit - totalCredit);
      } else {
        grandTotal += (totalCredit - totalDebit);
      }
    });
    return grandTotal;
  }, [cumulativeTransactions, accounts]);

  // C. Modal Disetor: "Modal Saham" or "Tambahan Modal Disetor"
  const totalModalDisetor = useMemo(() => {
    const targetTypes = ["Modal Saham", "Tambahan Modal Disetor"];
    const matchingAccounts = accounts.filter(acc => {
      const accType = acc.account_type || '';
      return targetTypes.includes(accType);
    });

    let grandTotal = 0;
    matchingAccounts.forEach(account => {
      const code = account.account_code || account.code;
      let totalDebit = 0;
      let totalCredit = 0;

      cumulativeTransactions.forEach(tx => {
        tx.entries.forEach(entry => {
          if (entry.accountCode === code) {
            totalDebit += entry.debit;
            totalCredit += entry.credit;
          }
        });
      });

      const normal = account.normal_balance || 'Debit';
      if (normal === 'Debit') {
        grandTotal += (totalDebit - totalCredit);
      } else {
        grandTotal += (totalCredit - totalDebit);
      }
    });
    return grandTotal;
  }, [cumulativeTransactions, accounts]);

  // Additional Capital & Liquidity variables
  const utangBankJangkaPanjang = useMemo(() => computeAccountBalance('2301-01', cumulativeTransactions, accounts), [cumulativeTransactions, accounts]);
  const totalEkuitas = bs.totalEkuitas;
  const currentRatio = bs.totalLiabilitasJangkaPendek > 0 
    ? (bs.totalAsetLancar / bs.totalLiabilitasJangkaPendek) 
    : (bs.totalAsetLancar > 0 ? Infinity : 0);

  // Asset Summary (Rekapitulasi Aset) matching AssetManager.tsx fiscal category classifications
  const rekapAset = useMemo(() => {
    let totalPerolehan = 0;
    let totalTanahBangunan = 0;
    let totalAsetLainnya = 0;
    let totalHartaTakBerwujud = 0;

    assets.forEach(asset => {
      const price = asset.acquisitionprice || asset.cost || 0;
      totalPerolehan += price;

      const cat = (asset.category || '').toLowerCase();
      if (cat.includes('tanah') || cat.includes('bangunan') || cat === 'tanah dan bangunan') {
        totalTanahBangunan += price;
      } else if (cat.includes('tak berwujud') || cat.includes('berwujud') || cat === 'harta tak berwujud - net') {
        totalHartaTakBerwujud += price;
      } else {
        totalAsetLainnya += price;
      }
    });

    return {
      totalPerolehan,
      totalTanahBangunan,
      totalAsetLainnya,
      totalHartaTakBerwujud
    };
  }, [assets]);

  // Sorting 5 last created transactions based on created_at descending
  const recentTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      if (a.created_at && b.created_at) {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      // Fallback to date
      const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      // Fallback to ID
      return b.id.localeCompare(a.id);
    }).slice(0, 5);
  }, [transactions]);

  // Specific operational expense breakdown for the chart widget (strictly from filtered transactions)
  const solarExpense = useMemo(() => computeAccountBalance('5101', filteredTransactions, accounts), [filteredTransactions, accounts]);
  const uangJalanExpense = useMemo(() => computeAccountBalance('5102', filteredTransactions, accounts), [filteredTransactions, accounts]);
  const perbaikanExpense = useMemo(() => computeAccountBalance('5103', filteredTransactions, accounts), [filteredTransactions, accounts]);
  const gajiExpense = useMemo(() => computeAccountBalance('5104', filteredTransactions, accounts), [filteredTransactions, accounts]);
  const penyusutanExpense = useMemo(() => computeAccountBalance('5105', filteredTransactions, accounts), [filteredTransactions, accounts]);
  const adminExpense = useMemo(() => computeAccountBalance('5106', filteredTransactions, accounts), [filteredTransactions, accounts]);

  const totalExpense = is.totalBeban || 1; // avoid divide by zero

  const expenseBreakdown = [
    { name: 'Solar Industri', amount: solarExpense, pct: (solarExpense / totalExpense) * 100, color: 'bg-amber-500' },
    { name: 'Uang Jalan Sopir', amount: uangJalanExpense, pct: (uangJalanExpense / totalExpense) * 100, color: 'bg-blue-600' },
    { name: 'Gaji Karyawan & Sopir', amount: gajiExpense, pct: (gajiExpense / totalExpense) * 100, color: 'bg-emerald-500' },
    { name: 'Perbaikan Truk', amount: perbaikanExpense, pct: (perbaikanExpense / totalExpense) * 100, color: 'bg-red-500' },
    { name: 'Penyusutan Armada', amount: penyusutanExpense, pct: (penyusutanExpense / totalExpense) * 100, color: 'bg-indigo-500' },
    { name: 'Admin & Umum', amount: adminExpense, pct: (adminExpense / totalExpense) * 100, color: 'bg-slate-500' },
  ].filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount);

  return (
    <div id="dashboard-section" className="space-y-6">
      {/* Header with year filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 id="dashboard-title" className="text-2xl font-bold text-slate-800 tracking-tight">Kinerja Keuangan & Operasional</h2>
          <p className="text-slate-500 text-sm">Pemantauan real-time transaksi angkutan BBM PT. Jayapura Transport</p>
        </div>
        
        {/* Year Filter Dropdown */}
        <div className="flex items-center gap-3 self-start md:self-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 shadow-xs transition-all hover:bg-slate-100">
          <Calendar className="w-4 h-4 text-slate-500" />
          <label className="text-xs font-bold text-slate-600 shrink-0">Tahun Buku:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs font-bold font-mono text-slate-800 bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer pr-1"
          >
            {yearsList.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards (Filtered by Selected Year) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Pendapatan */}
        <div id="kpi-revenue" className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 duration-200">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Pendapatan</p>
              <h3 className="text-xl font-bold font-mono text-slate-900 mt-1">{formatRupiah(is.totalPendapatan)}</h3>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
            <span className="text-emerald-600 font-bold font-mono">100%</span> dari pengiriman BBM korporat
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500"></div>
        </div>

        {/* Card 2: Beban Usaha */}
        <div id="kpi-expenses" className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 duration-200">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Beban Usaha</p>
              <h3 className="text-xl font-bold font-mono text-slate-900 mt-1">{formatRupiah(is.totalBeban)}</h3>
            </div>
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
            <span className="text-rose-600 font-bold font-mono">
              {is.totalPendapatan > 0 ? ((is.totalBeban / is.totalPendapatan) * 100).toFixed(1) : 0}%
            </span> rasio beban terhadap pendapatan
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-500"></div>
        </div>

        {/* Card 3: Pendapatan & Beban Lainnya (Non-Operasional) */}
        <div id="kpi-other-net" className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 duration-200">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pendapatan & Beban Lainnya</p>
              <h3 className={`text-xl font-bold font-mono mt-1 ${netLainnya >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatRupiah(netLainnya)}
              </h3>
            </div>
            <div className={`p-2.5 rounded-xl ${netLainnya >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
            <span className={`font-bold font-mono ${netLainnya >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {netLainnya >= 0 ? 'Surplus' : 'Defisit'}
            </span> non-operasional luar usaha
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500"></div>
        </div>

        {/* Card 4: Laba Bersih */}
        <div id="kpi-net-income" className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 duration-200">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Laba Bersih</p>
              <h3 className={`text-xl font-bold font-mono mt-1 ${is.labaBersih >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatRupiah(is.labaBersih)}
              </h3>
            </div>
            <div className={`p-2.5 rounded-xl ${is.labaBersih >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
            <span className={`font-bold font-mono ${is.labaBersih >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {is.totalPendapatan > 0 ? ((is.labaBersih / is.totalPendapatan) * 100).toFixed(1) : 0}%
            </span> margin laba bersih (profit margin)
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-sky-500"></div>
        </div>
      </div>

      {/* Main Grid: charts and mini lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Laba Rugi Summary, Cost Breakdown, and Rekapitulasi Aset */}
        <div className="lg:col-span-2 space-y-6">
          


          {/* Cost breakdown widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="p-1.5 bg-slate-100 rounded-lg text-slate-600">
                <FileText className="w-4 h-4" />
              </span>
              Alokasi Biaya Operasional (Beban)
            </h3>
            
            {expenseBreakdown.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm italic">
                Tidak ada beban biaya yang dicatat pada periode ini.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  {expenseBreakdown.map((item, idx) => (
                    <div 
                      key={idx}
                      style={{ width: `${item.pct}%` }} 
                      className={`${item.color} h-full first:rounded-l-full last:rounded-r-full transition-all`}
                      title={`${item.name}: ${formatRupiah(item.amount)} (${item.pct.toFixed(1)}%)`}
                    />
                  ))}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {expenseBreakdown.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className={`w-3 h-3 rounded-full ${item.color} shrink-0`} />
                        <span className="text-slate-600 font-medium">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold font-mono text-slate-800">{formatRupiah(item.amount)}</p>
                        <p className="text-[10px] font-mono text-slate-400">{item.pct.toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Rekapitulasi Aset Widget (Goal 3) */}
          <div className="bg-gradient-to-r from-slate-950 to-slate-800 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
            <div className="flex items-start justify-between">
              <div>
                <span className="bg-sky-500/25 text-sky-300 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full border border-sky-400/20">Rekapitulasi Aset</span>
                <h3 className="text-lg font-bold mt-3 mb-1">Rekapitulasi Penyusutan Fiskal Coretax</h3>
                <p className="text-slate-300 text-xs md:text-sm leading-normal">
                  Kalkulasi nilai perolehan seluruh kelompok harta terdaftar sesuai dengan standar audit fiskal PT. Jayapura Transport.
                </p>
              </div>
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-sky-400 hidden sm:block">
                <Building className="w-7 h-7" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10 font-sans">
              <div className="bg-white/5 border border-white/5 rounded-xl p-4 transition-all hover:bg-white/10">
                <span className="text-[10px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Total Harga Perolehan (All Assets)</span>
                <p className="text-lg font-extrabold font-mono text-white mt-1.5">
                  {formatRupiah(rekapAset.totalPerolehan)}
                </p>
                <span className="text-[10px] text-sky-300 font-semibold font-mono mt-0.5 block">{assets.length} unit aset terdaftar</span>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-4 transition-all hover:bg-white/10">
                <span className="text-[10px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Total Perolehan Tanah & Bangunan</span>
                <p className="text-lg font-extrabold font-mono text-amber-300 mt-1.5">
                  {formatRupiah(rekapAset.totalTanahBangunan)}
                </p>
                <span className="text-[10px] text-slate-400 font-semibold font-mono mt-0.5 block font-sans">Sesuai porsi aktiva tidak bergerak</span>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-4 transition-all hover:bg-white/10">
                <span className="text-[10px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Total Perolehan Aset Tetap Lainnya</span>
                <p className="text-lg font-extrabold font-mono text-emerald-300 mt-1.5">
                  {formatRupiah(rekapAset.totalAsetLainnya)}
                </p>
                <span className="text-[10px] text-slate-400 font-semibold font-mono mt-0.5 block font-sans">Termasuk Armada Truk & Perlengkapan</span>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-4 transition-all hover:bg-white/10">
                <span className="text-[10px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Total Perolehan Harta Tak Berwujud - Net</span>
                <p className="text-lg font-extrabold font-mono text-indigo-300 mt-1.5">
                  {formatRupiah(rekapAset.totalHartaTakBerwujud)}
                </p>
                <span className="text-[10px] text-slate-400 font-semibold font-mono mt-0.5 block font-sans">Paten, goodwill, dan lisensi perpajakan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Liquidity & Capital Structure, Recent Activity */}
        <div className="space-y-6">
          
          {/* Likuiditas & Struktur Modal Widget (Goal 5) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 rounded-lg text-blue-700">
                <Activity className="w-4 h-4" />
              </span>
              Likuiditas & Struktur Modal
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-medium">Berdasarkan data Laporan Posisi Keuangan (Neraca) per {selectedYear}</p>
            
            <div className="space-y-4">
              {/* 1. Kas & Setara Kas */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Kas & Setara Kas</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Likuiditas tunai siap pakai</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(cashBalance)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (cashBalance / (bs.totalAset || 1)) * 100)}%` }}></div>
                </div>
              </div>

              {/* 2. Piutang Usaha */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Piutang Usaha</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Pihak Ketiga & Hubungan Istimewa</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(totalPiutangUsaha)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, (totalPiutangUsaha / (bs.totalAset || 1)) * 100)}%` }}></div>
                </div>
              </div>

              {/* 3. Utang Usaha */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Utang Usaha</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Pihak Ketiga & Hubungan Istimewa</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(totalUtangUsaha)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-400 rounded-full" style={{ width: `${Math.min(100, (totalUtangUsaha / (bs.totalLiabilitasDanEkuitas || 1)) * 100)}%` }}></div>
                </div>
              </div>

              {/* 4. Modal Disetor */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Modal Disetor</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Modal Saham & Tambahan Modal Disetor</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(totalModalDisetor)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, (totalModalDisetor / (bs.totalEkuitas || 1)) * 100)}%` }}></div>
                </div>
              </div>

              {/* 5. Utang Bank Jangka Panjang */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Utang Bank Jangka Panjang</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Liabilitas institusi terstruktur</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(utangBankJangkaPanjang)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(100, (utangBankJangkaPanjang / (bs.totalLiabilitas || 1)) * 100)}%` }}></div>
                </div>
              </div>

              {/* 6. Total Ekuitas */}
              <div>
                <div className="flex justify-between items-start text-xs mb-1">
                  <div>
                    <span className="font-semibold text-slate-700 block">Total Ekuitas</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Keseluruhan ekuitas pemegang saham</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{formatRupiah(totalEkuitas)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-600 rounded-full" style={{ width: `${Math.min(100, (totalEkuitas / (bs.totalLiabilitasDanEkuitas || 1)) * 100)}%` }}></div>
                </div>
              </div>
            </div>

            {/* Current Ratio and liquidity indices */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-sky-600" />
                Current Ratio:
              </span>
              <span className={`text-xs font-extrabold font-mono px-3 py-1 rounded-full border ${
                currentRatio >= 2.0 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : currentRatio >= 1.0 
                    ? 'bg-amber-50 text-amber-700 border-amber-200' 
                    : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                {currentRatio === Infinity ? 'Infinity' : `${currentRatio.toFixed(2)}x`}
              </span>
            </div>
          </div>

          {/* Recent Ledger Transactions (Goal 4) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <span className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                  <FileText className="w-4 h-4" />
                </span>
                Aktivitas Transaksi Terakhir
              </h3>
              <button 
                onClick={() => setActiveTab('jurnal')}
                className="text-xs text-sky-700 hover:underline font-bold"
              >
                Lihat Semua
              </button>
            </div>

            <div className="space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs italic">
                  Belum ada transaksi jurnal umum tercatat.
                </div>
              ) : (
                recentTransactions.map((tx) => {
                  const txAmount = tx.entries.reduce((sum, e) => sum + e.debit, 0);
                  return (
                    <div key={tx.id} className="border-b border-slate-100 pb-3 last:border-none last:pb-0">
                      <div className="flex justify-between items-start">
                        <p className="text-xs font-semibold text-slate-700 line-clamp-1" title={tx.description}>
                          {tx.description}
                        </p>
                        <span className="text-xs font-mono font-bold text-slate-800 pl-2">
                          {formatRupiah(txAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[9px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-100">
                          {tx.id.length > 8 ? `${tx.id.substring(0, 8)}...` : tx.id}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tx.date}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
