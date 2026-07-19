import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Account } from '../types';
import { DEFAULT_ACCOUNTS, formatRupiah } from '../data/accountingData';
import { fetchAccountsFromDb } from '../lib/supabase';
import { BookOpen, Calendar, ArrowRight, Wallet, ChevronDown, Search, Printer } from 'lucide-react';

interface BukuBesarProps {
  transactions: Transaction[];
}

interface LedgerLine {
  date: string;
  txId: string;
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export default function BukuBesar({ transactions }: BukuBesarProps) {
  const [accountsList, setAccountsList] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [selectedAccountCode, setSelectedAccountCode] = useState('1001-01'); // default to Kas di Pak Budi
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter accounts list for search
  const filteredAccounts = useMemo(() => {
    if (!searchQuery.trim()) return accountsList;
    const query = searchQuery.toLowerCase();
    return accountsList.filter(acc => {
      const code = (acc.account_code || acc.code || '').toLowerCase();
      const name = (acc.account_name || acc.name || '').toLowerCase();
      const type = (acc.account_type || acc.type || '').toLowerCase();
      return code.includes(query) || name.includes(query) || type.includes(query);
    });
  }, [searchQuery, accountsList]);

  // Fetch accounts from database dynamically on component mount
  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const dbAccounts = await fetchAccountsFromDb();
        if (dbAccounts && dbAccounts.length > 0) {
          setAccountsList(dbAccounts);
        }
      } catch (e) {
        console.error('Gagal memuat daftar akun buku besar:', e);
      }
    };
    loadAccounts();
  }, []);

  const selectedAccount = useMemo(() => {
    return accountsList.find(acc => (acc.account_code || acc.code) === selectedAccountCode) || accountsList[0];
  }, [selectedAccountCode, accountsList]);

  // Generate ledger entries with running balance chronologically
  const ledgerLines = useMemo(() => {
    // 1. Sort transactions by date
    const sortedTx = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let runningBal = 0;
    const lines: LedgerLine[] = [];
    const normalBal = selectedAccount ? (selectedAccount.normal_balance || selectedAccount.normalBalance) : 'Debit';

    sortedTx.forEach(tx => {
      tx.entries.forEach(entry => {
        if (entry.accountCode === selectedAccountCode) {
          const deb = entry.debit;
          const cred = entry.credit;

          // Calculate running balance based on normal balance type
          if (normalBal === 'Debit') {
            runningBal += (deb - cred);
          } else {
            runningBal += (cred - deb);
          }

          lines.push({
            date: tx.date,
            txId: tx.id,
            description: tx.description,
            debit: deb,
            credit: cred,
            runningBalance: runningBal
          });
        }
      });
    });

    return lines;
  }, [transactions, selectedAccountCode, selectedAccount]);

  // Calculate totals
  const totalDebit = ledgerLines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = ledgerLines.reduce((sum, line) => sum + line.credit, 0);
  const finalBalance = ledgerLines.length > 0 ? ledgerLines[ledgerLines.length - 1].runningBalance : 0;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Mohon izinkan popup untuk mencetak laporan ini');
      return;
    }
    
    const accountName = selectedAccount ? (selectedAccount.account_name || selectedAccount.name) : '-';
    const accountCode = selectedAccount ? (selectedAccount.account_code || selectedAccount.code) : selectedAccountCode;
    const categoryName = selectedAccount ? (selectedAccount.main_category || selectedAccount.sub_category || selectedAccount.type || 'Aktiva') : 'Aktiva';
    const normalBalType = selectedAccount ? (selectedAccount.normal_balance || selectedAccount.normalBalance || 'Debit') : 'Debit';

    printWindow.document.write(`
      <html>
        <head>
          <title>PT. JAYAPURA TRANSPORT - Buku Besar ${accountCode}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0f172a; padding-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; text-transform: uppercase; color: #0f172a; }
            .header h2 { margin: 5px 0 0; font-size: 16px; font-weight: 600; color: #0284c7; text-transform: uppercase; letter-spacing: 1px; }
            .header p { margin: 8px 0 0; font-size: 12px; color: #64748b; font-family: monospace; }
            
            .info-grid { display: flex; justify-content: space-between; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 25px; font-size: 12px; }
            .info-col { display: flex; flex-direction: column; gap: 4px; }
            .info-label { font-weight: bold; color: #475569; }
            
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background-color: #f8fafc; font-weight: bold; text-transform: uppercase; font-family: monospace; }
            .text-right { text-align: right; }
            .font-mono { font-family: monospace; }
            .total-row { font-weight: bold; background-color: #f1f5f9; }
            
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PT. JAYAPURA TRANSPORT</h1>
            <h2>Buku Besar (General Ledger)</h2>
            <p>Dicetak Pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          
          <div class="info-grid">
            <div class="info-col">
              <div><span class="info-label">Nama Akun:</span> ${accountName}</div>
              <div><span class="info-label">Kode Akun:</span> ${accountCode}</div>
            </div>
            <div class="info-col" style="text-align: right;">
              <div><span class="info-label">Kategori:</span> ${categoryName}</div>
              <div><span class="info-label">Saldo Normal:</span> ${normalBalType}</div>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>ID Jurnal</th>
                <th>Deskripsi Transaksi</th>
                <th class="text-right">Debit (Rp)</th>
                <th class="text-right">Kredit (Rp)</th>
                <th class="text-right">Saldo Berjalan (Rp)</th>
              </tr>
            </thead>
            <tbody class="font-mono">
              ${ledgerLines.length === 0 ? `
                <tr>
                  <td colspan="6" style="text-align: center; padding: 30px; font-family: sans-serif; color: #64748b; font-style: italic;">Belum ada riwayat transaksi dicatat untuk akun ini.</td>
                </tr>
              ` : ledgerLines.map(line => `
                <tr>
                  <td>${line.date}</td>
                  <td>${line.txId}</td>
                  <td style="font-family: sans-serif;">${line.description}</td>
                  <td class="text-right">${line.debit > 0 ? formatRupiah(line.debit) : '-'}</td>
                  <td class="text-right">${line.credit > 0 ? formatRupiah(line.credit) : '-'}</td>
                  <td class="text-right" style="font-weight: bold;">${formatRupiah(line.runningBalance)}</td>
                </tr>
              `).join('')}
            </tbody>
            ${ledgerLines.length > 0 ? `
              <tfoot>
                <tr class="total-row">
                  <td colspan="3" class="text-right" style="font-family: sans-serif;">MUTASI KUMULATIF & SALDO AKHIR:</td>
                  <td class="text-right">${formatRupiah(totalDebit)}</td>
                  <td class="text-right">${formatRupiah(totalCredit)}</td>
                  <td class="text-right" style="color: #0284c7; font-size: 12px;">${formatRupiah(finalBalance)}</td>
                </tr>
              </tfoot>
            ` : ''}
          </table>

          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div id="buku-besar-section" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Buku Besar (General Ledger)</h2>
          <p className="text-slate-500 text-sm">Rincian mutasi debit/kredit dan saldo berjalan untuk setiap akun keuangan</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold border border-slate-200 transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
        >
          <Printer className="w-4 h-4 text-indigo-600" />
          Cetak Buku Besar
        </button>
      </div>

      {/* Account Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="w-full">
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Pilih Akun Buku Besar</label>
            <div className="relative w-full md:w-80" ref={dropdownRef}>
              <button
                type="button"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 flex justify-between items-center text-left"
                onClick={() => setIsOpen(!isOpen)}
              >
                <span className="truncate">
                  {selectedAccount ? `${selectedAccount.account_code || selectedAccount.code} - ${selectedAccount.account_name || selectedAccount.name}` : selectedAccountCode}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-1.5" />
              </button>

              {isOpen && (
                <div className="absolute left-0 mt-1 w-full md:w-[480px] bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2 space-y-2 animate-in fade-in slide-in-from-top-1 duration-100">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                      placeholder="Cari kode atau nama akun..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onClick={(e) => e.stopPropagation()} // Prevent closing dropdown on input click
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {filteredAccounts.length > 0 ? (
                      filteredAccounts.map(acc => {
                        const code = acc.account_code || acc.code;
                        const name = acc.account_name || acc.name;
                        const type = acc.account_type || acc.type;
                        const isSelected = code === selectedAccountCode;
                        return (
                          <button
                            key={code}
                            type="button"
                            className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-slate-50 rounded-md flex flex-col gap-0.5 ${
                              isSelected ? 'bg-indigo-50 font-bold text-indigo-700' : 'text-slate-700 font-medium'
                            }`}
                            onClick={() => {
                              setSelectedAccountCode(code);
                              setIsOpen(false);
                              setSearchQuery('');
                            }}
                          >
                            <div className="flex justify-between items-center gap-2">
                              <span className="font-mono text-slate-900 font-bold">{code}</span>
                              <span className="text-[9px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded uppercase font-mono font-normal">
                                {type}
                              </span>
                            </div>
                            <span className="truncate text-slate-600 block max-w-full" title={name}>{name}</span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="text-center py-4 text-xs text-slate-400">Akun tidak ditemukan</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Info Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Saldo Normal</span>
            <span className="text-sm font-bold text-slate-700">{selectedAccount ? (selectedAccount.normal_balance || selectedAccount.normalBalance) : 'Debit'}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Kategori Akun</span>
            <span className="text-sm font-bold text-slate-700">{selectedAccount ? (selectedAccount.main_category || selectedAccount.sub_category || selectedAccount.type) : 'Aktiva'}</span>
          </div>
          <div className="col-span-2 md:col-span-1">
            <span className="text-[10px] text-indigo-500 uppercase font-mono block font-bold">Saldo Akhir</span>
            <span className="text-base font-bold font-mono text-indigo-600">{formatRupiah(finalBalance)}</span>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <span className="text-xs font-bold text-slate-600 font-mono">
            MUTASI HISTORIS AKUN • {selectedAccount ? (selectedAccount.account_code || selectedAccount.code) : selectedAccountCode}
          </span>
          <span className="text-xs text-slate-400 font-mono">{ledgerLines.length} Transaksi Terpaut</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/50 text-[10px] font-bold uppercase font-mono text-slate-500 tracking-wider">
                <th className="py-3 px-4 w-28">Tanggal</th>
                <th className="py-3 px-4 w-28">ID Jurnal</th>
                <th className="py-3 px-4">Deskripsi Transaksi</th>
                <th className="py-3 px-4 text-right w-36">Debit (Rp)</th>
                <th className="py-3 px-4 text-right w-36">Kredit (Rp)</th>
                <th className="py-3 px-4 text-right w-40">Saldo Berjalan (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-xs">
              {ledgerLines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    Belum ada riwayat transaksi dicatat untuk akun ini.
                  </td>
                </tr>
              ) : (
                ledgerLines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono text-slate-500">{line.date}</td>
                    <td className="py-3 px-4 font-mono">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold text-[10px]">
                        {line.txId}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">{line.description}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-900">
                      {line.debit > 0 ? formatRupiah(line.debit) : '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-900">
                      {line.credit > 0 ? formatRupiah(line.credit) : '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-950 bg-indigo-50/20">
                      {formatRupiah(line.runningBalance)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {ledgerLines.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-200 font-mono font-bold text-slate-700">
                  <td colSpan={3} className="py-3 px-4 text-right text-[10px] uppercase">Total Kumulatif & Saldo Akhir:</td>
                  <td className="py-3 px-4 text-right">{formatRupiah(totalDebit)}</td>
                  <td className="py-3 px-4 text-right">{formatRupiah(totalCredit)}</td>
                  <td className="py-3 px-4 text-right text-indigo-700 bg-indigo-50/50">{formatRupiah(finalBalance)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
