import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, JournalEntryLine, Account } from '../types';
import { DEFAULT_ACCOUNTS, formatRupiah } from '../data/accountingData';
import { fetchAccountsFromDb } from '../lib/supabase';
import { Plus, Trash2, Check, AlertCircle, RefreshCw, Search, Calendar, FileSpreadsheet, Edit } from 'lucide-react';

interface JournalManagerProps {
  transactions: Transaction[];
  onAddTransaction: (newTx: Transaction) => Promise<void>;
  onUpdateTransaction: (updatedTx: Transaction) => Promise<void>;
  onResetTransactions: () => void;
}

const formatThousand = (val: number | string): string => {
  if (val === undefined || val === null || val === '') return '';
  const clean = String(val).replace(/\D/g, '');
  if (!clean) return '';
  return Number(clean).toLocaleString('id-ID');
};

const parseThousand = (val: string): string => {
  const clean = val.replace(/\D/g, '');
  return clean;
};

interface CustomTemplate {
  id: number;
  name: string;
  description: string;
  reference: string;
  entries: {
    accountCode: string;
    debit: number;
    credit: number;
  }[];
}

export default function JournalManager({ transactions, onAddTransaction, onUpdateTransaction, onResetTransactions }: JournalManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [accountsList, setAccountsList] = useState<Account[]>(DEFAULT_ACCOUNTS);
  
  // Date Range Filter States
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}-01`;
  });
  const [endDate, setEndDate] = useState<string>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  
  // State for Add Transaction Form
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [entries, setEntries] = useState<JournalEntryLine[]>([
    { accountCode: '1001-01', debit: 0, credit: 0 },
    { accountCode: '4101-01', debit: 0, credit: 0 }
  ]);
  const [formError, setFormError] = useState('');

  // 10 Custom Templates State
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>(() => {
    const saved = localStorage.getItem('custom_journal_templates_10');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading custom templates:', e);
      }
    }
    // Default 10 empty templates
    return Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `Template Kustom ${i + 1}`,
      description: '',
      reference: '',
      entries: [
        { accountCode: '1001-01', debit: 0, credit: 0 },
        { accountCode: '4101-01', debit: 0, credit: 0 }
      ]
    }));
  });

  const [editingTemplate, setEditingTemplate] = useState<CustomTemplate | null>(null);
  const [tempTemplateName, setTempTemplateName] = useState('');
  const [tempTemplateDesc, setTempTemplateDesc] = useState('');
  const [tempTemplateRef, setTempTemplateRef] = useState('');
  const [tempTemplateEntries, setTempTemplateEntries] = useState<JournalEntryLine[]>([]);
  const [templateError, setTemplateError] = useState('');

  const applyCustomTemplate = (template: CustomTemplate) => {
    setDescription(template.description || '');
    setReference(template.reference || '');
    if (template.entries && template.entries.length > 0) {
      setEntries(template.entries.map(e => ({
        accountCode: e.accountCode,
        debit: e.debit,
        credit: e.credit
      })));
    } else {
      setEntries([
        { accountCode: '1001-01', debit: 0, credit: 0 },
        { accountCode: '4101-01', debit: 0, credit: 0 }
      ]);
    }
    setFormError('');
  };

  const handleOpenEditTemplate = (tpl: CustomTemplate) => {
    setEditingTemplate(tpl);
    setTempTemplateName(tpl.name);
    setTempTemplateDesc(tpl.description || '');
    setTempTemplateRef(tpl.reference || '');
    setTempTemplateEntries(tpl.entries.map(e => ({ ...e })));
    setTemplateError('');
  };

  const updateTempTemplateEntryLine = (index: number, field: keyof JournalEntryLine, value: string) => {
    const updated = [...tempTemplateEntries];
    if (field === 'accountCode') {
      updated[index].accountCode = value;
    } else if (field === 'debit') {
      updated[index].debit = Math.max(0, Number(value) || 0);
      if (updated[index].debit > 0) updated[index].credit = 0;
    } else if (field === 'credit') {
      updated[index].credit = Math.max(0, Number(value) || 0);
      if (updated[index].credit > 0) updated[index].debit = 0;
    }
    setTempTemplateEntries(updated);
  };

  const addTempTemplateEntryLine = () => {
    const defaultAcc = accountsList.length > 0 ? accountsList[0].account_code : '1001-01';
    setTempTemplateEntries([...tempTemplateEntries, { accountCode: defaultAcc, debit: 0, credit: 0 }]);
  };

  const removeTempTemplateEntryLine = (index: number) => {
    if (tempTemplateEntries.length <= 1) {
      setTemplateError('Template harus memiliki minimal 1 akun.');
      return;
    }
    setTempTemplateEntries(tempTemplateEntries.filter((_, i) => i !== index));
  };

  const saveCustomTemplate = () => {
    if (!tempTemplateName.trim()) {
      setTemplateError('Nama template harus diisi.');
      return;
    }
    const updatedTemplates = customTemplates.map(tpl => {
      if (tpl.id === editingTemplate?.id) {
        return {
          id: tpl.id,
          name: tempTemplateName,
          description: tempTemplateDesc,
          reference: tempTemplateRef,
          entries: tempTemplateEntries.map(e => ({
            accountCode: e.accountCode,
            debit: Number(e.debit) || 0,
            credit: Number(e.credit) || 0
          }))
        };
      }
      return tpl;
    });
    setCustomTemplates(updatedTemplates);
    localStorage.setItem('custom_journal_templates_10', JSON.stringify(updatedTemplates));
    setEditingTemplate(null);
  };

  // Fetch accounts from database dynamically on component mount / form open
  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const dbAccounts = await fetchAccountsFromDb();
        if (dbAccounts && dbAccounts.length > 0) {
          setAccountsList(dbAccounts);
        }
      } catch (e) {
        console.error('Gagal memuat daftar akun dinamis:', e);
      }
    };
    loadAccounts();
  }, [isAddOpen]);

  // Calculate sum of debits and credits in the form
  const totalDebits = entries.reduce((sum, e) => sum + (Number(e.debit) || 0), 0);
  const totalCredits = entries.reduce((sum, e) => sum + (Number(e.credit) || 0), 0);
  const isBalanced = totalDebits === totalCredits && totalDebits > 0;

  // Search & Filter Transactions
  const filteredTx = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (tx.reference && tx.reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          tx.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesDate = true;
    if (tx.date) {
      if (startDate && tx.date < startDate) matchesDate = false;
      if (endDate && tx.date > endDate) matchesDate = false;
    } else {
      if (startDate || endDate) matchesDate = false;
    }
    
    return matchesSearch && matchesDate;
  });

  // Handle entry line updates
  const updateEntryLine = (index: number, field: keyof JournalEntryLine, value: string) => {
    const updated = [...entries];
    if (field === 'accountCode') {
      updated[index].accountCode = value;
    } else if (field === 'debit') {
      updated[index].debit = Math.max(0, Number(value) || 0);
      if (updated[index].debit > 0) {
        updated[index].credit = 0; // standard single line is either debit or credit
      }
    } else if (field === 'credit') {
      updated[index].credit = Math.max(0, Number(value) || 0);
      if (updated[index].credit > 0) {
        updated[index].debit = 0; // standard single line is either debit or credit
      }
    }
    setEntries(updated);
    setFormError('');
  };

  const addEntryLine = () => {
    // Default to first available account in the list or standard cash account
    const defaultAcc = accountsList.length > 0 ? accountsList[0].account_code : '1001-01';
    setEntries([...entries, { accountCode: defaultAcc, debit: 0, credit: 0 }]);
  };

  const removeEntryLine = (index: number) => {
    if (entries.length <= 2) {
      setFormError('Jurnal harus memiliki minimal 2 akun (Double-Entry).');
      return;
    }
    const updated = entries.filter((_, i) => i !== index);
    setEntries(updated);
  };

  // Pre-load a template to make things faster for the user
  const applyTemplate = (type: 'pendapatan_tunai' | 'pendapatan_kredit' | 'beli_solar' | 'gaji' | 'servis') => {
    switch (type) {
      case 'pendapatan_tunai':
        setDescription('Penerimaan pendapatan pengiriman BBM SPBU Jayapura');
        setReference('INV-' + Math.floor(100 + Math.random() * 900));
        setEntries([
          { accountCode: '1001-01', debit: 50000000, credit: 0 },
          { accountCode: '4101-01', debit: 0, credit: 50000000 }
        ]);
        break;
      case 'pendapatan_kredit':
        setDescription('Pengiriman BBM Depot Pertamina Jayapura - Piutang Usaha');
        setReference('INV-' + Math.floor(100 + Math.random() * 900));
        setEntries([
          { accountCode: '1003-01', debit: 75000000, credit: 0 },
          { accountCode: '4101-01', debit: 0, credit: 75000000 }
        ]);
        break;
      case 'beli_solar':
        setDescription('Pembelian solar industri armada truk tangki BBM');
        setReference('SLR-' + Math.floor(100 + Math.random() * 900));
        setEntries([
          { accountCode: '5101-01', debit: 15000000, credit: 0 },
          { accountCode: '1001-01', debit: 0, credit: 15000000 }
        ]);
        break;
      case 'gaji':
        setDescription('Pembayaran uang jalan sopir / gaji kru tangki bulanan');
        setReference('GJ-' + Math.floor(100 + Math.random() * 900));
        setEntries([
          { accountCode: '5102-01', debit: 8000000, credit: 0 },
          { accountCode: '1001-01', debit: 0, credit: 8000000 }
        ]);
        break;
      case 'servis':
        setDescription('Biaya servis dan pemeliharaan ban armada truk tangki');
        setReference('SRV-' + Math.floor(100 + Math.random() * 900));
        setEntries([
          { accountCode: '5103-01', debit: 4500000, credit: 0 },
          { accountCode: '1001-01', debit: 0, credit: 4500000 }
        ]);
        break;
    }
  };

  const handleCloseModal = () => {
    setIsAddOpen(false);
    setEditingTxId(null);
  };

  const handleAddNewClick = () => {
    setEditingTxId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setReference('');
    setEntries([
      { accountCode: '1001-01', debit: 0, credit: 0 },
      { accountCode: '4101-01', debit: 0, credit: 0 }
    ]);
    setIsAddOpen(true);
    setFormError('');
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setDate(tx.date);
    setDescription(tx.description);
    setReference(tx.reference || '');
    setEntries(tx.entries.map(e => ({
      accountCode: e.accountCode,
      debit: e.debit,
      credit: e.credit
    })));
    setIsAddOpen(true);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setFormError('Keterangan transaksi harus diisi.');
      return;
    }
    if (totalDebits !== totalCredits) {
      setFormError('Debit dan Kredit tidak seimbang (Unbalanced).');
      return;
    }
    if (totalDebits <= 0) {
      setFormError('Nilai transaksi harus lebih besar dari Rp 0.');
      return;
    }

    try {
      if (editingTxId) {
        const updatedTx: Transaction = {
          id: editingTxId,
          date,
          description,
          reference: reference || undefined,
          entries: entries.map(e => ({
            accountCode: e.accountCode,
            debit: Number(e.debit) || 0,
            credit: Number(e.credit) || 0
          }))
        };
        await onUpdateTransaction(updatedTx);
      } else {
        const newTx: Transaction = {
          id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
          date,
          description,
          reference: reference || undefined,
          entries: entries.map(e => ({
            accountCode: e.accountCode,
            debit: Number(e.debit) || 0,
            credit: Number(e.credit) || 0
          }))
        };
        await onAddTransaction(newTx);
      }
      
      // Reset Form on Success
      setDescription('');
      setReference('');
      setEntries([
        { accountCode: '1001-01', debit: 0, credit: 0 },
        { accountCode: '4101-01', debit: 0, credit: 0 }
      ]);
      setEditingTxId(null);
      setIsAddOpen(false);
      setFormError('');
    } catch (err: any) {
      console.error('Error saving transaction in form:', err);
      setFormError(err.message || 'Gagal menyimpan transaksi ke database. Pastikan database / trigger terpasang dengan benar.');
    }
  };

  return (
    <div id="journal-manager-section" className="space-y-6">
      {/* Static Header Container */}
      <div className="bg-white border-b border-slate-100 pb-5 space-y-5">
        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 id="journal-title" className="text-2xl font-bold text-slate-800 tracking-tight">Buku Jurnal Umum</h2>
            <p className="text-slate-500 text-sm">Pencatatan kronologis seluruh transaksi keuangan (Double-Entry Bookkeeping)</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleAddNewClick}
              className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tambah Transaksi
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            {/* Date Filters on the left */}
            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <div className="flex flex-col w-full sm:w-auto">
                <label htmlFor="start-date-picker" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Tanggal Awal</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="start-date-picker"
                    type="date"
                    className="pl-8.5 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex flex-col w-full sm:w-auto">
                <label htmlFor="end-date-picker" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Tanggal Akhir</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="end-date-picker"
                    type="date"
                    className="pl-8.5 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Search input in the remaining space */}
            <div className="flex-1 flex flex-col w-full">
              <label htmlFor="search-input" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Cari Deskripsi / Ref / Kode</label>
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="search-input"
                  type="text"
                  placeholder="Cari transaksi berdasarkan deskripsi, ref, atau kode..."
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingTxId ? `Edit Jurnal Transaksi [${editingTxId}]` : 'Catat Jurnal Transaksi Baru'}
                </h3>
                <p className="text-xs text-slate-500">Gunakan prinsip akuntansi double-entry yang seimbang</p>
              </div>
              <button 
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg px-2"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Templates */}
              <div className="bg-sky-50 border border-sky-100 rounded-lg p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-sky-800 block">10 Template Cepat Kustom (Dapat Diedit):</span>
                  <span className="text-[10px] text-sky-600 italic">Klik nama untuk terapkan, klik ✎ untuk kustomisasi</span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {customTemplates.map((tpl) => {
                    const isConfigured = tpl.description || tpl.name !== `Template Kustom ${tpl.id}`;
                    return (
                      <div key={tpl.id} className="relative flex items-center bg-white border border-slate-200 hover:border-sky-300 rounded-md transition-colors group">
                        <button
                          type="button"
                          onClick={() => applyCustomTemplate(tpl)}
                          className="flex-1 text-left text-[10px] px-2 py-1.5 font-medium transition-colors truncate pr-6 text-slate-700 hover:bg-sky-50/50"
                          title={`Klik untuk menerapkan:\nNama: ${tpl.name}\nDeskripsi: ${tpl.description || 'Belum diatur'}`}
                        >
                          <span className="font-bold text-sky-600 mr-0.5">#{tpl.id}</span>{' '}
                          <span className={isConfigured ? 'text-slate-800 font-semibold' : 'text-slate-400 italic'}>
                            {tpl.name}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditTemplate(tpl)}
                          className="absolute right-1 p-1 text-slate-400 hover:text-sky-600 hover:bg-slate-100 rounded-md transition-all"
                          title="Edit template ini"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                
                <div className="flex flex-wrap gap-1 border-t border-sky-100/60 pt-2 items-center">
                  <span className="text-[9px] font-bold text-sky-700/80 uppercase tracking-wide mr-1">Template Default:</span>
                  <button type="button" onClick={() => applyTemplate('pendapatan_tunai')} className="bg-white/80 hover:bg-slate-50 border border-slate-100 text-slate-600 text-[9px] px-2 py-0.5 rounded font-medium">
                    + Jasa Tunai
                  </button>
                  <button type="button" onClick={() => applyTemplate('pendapatan_kredit')} className="bg-white/80 hover:bg-slate-50 border border-slate-100 text-slate-600 text-[9px] px-2 py-0.5 rounded font-medium">
                    + Jasa Piutang
                  </button>
                  <button type="button" onClick={() => applyTemplate('beli_solar')} className="bg-white/80 hover:bg-slate-50 border border-slate-100 text-slate-600 text-[9px] px-2 py-0.5 rounded font-medium">
                    + Beli Solar
                  </button>
                  <button type="button" onClick={() => applyTemplate('gaji')} className="bg-white/80 hover:bg-slate-50 border border-slate-100 text-slate-600 text-[9px] px-2 py-0.5 rounded font-medium">
                    + Gaji/Uang Jalan
                  </button>
                  <button type="button" onClick={() => applyTemplate('servis')} className="bg-white/80 hover:bg-slate-50 border border-slate-100 text-slate-600 text-[9px] px-2 py-0.5 rounded font-medium">
                    + Biaya Servis
                  </button>
                </div>
              </div>

              {/* General Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal Transaksi</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan Jurnal (Deskripsi)</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Penerimaan pendapatan jasa angkut solar SPBU Sentani"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">No. Referensi / Kuitansi (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: INV-824 atau SLR-Pertamina"
                  className="w-full max-w-xs px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              {/* Account entry list */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-800">Rincian Akun Jurnal</span>
                  <button
                    type="button"
                    onClick={addEntryLine}
                    className="text-xs text-sky-600 hover:underline font-bold flex items-center gap-1"
                  >
                    + Tambah Akun
                  </button>
                </div>

                {entries.map((entry, index) => (
                  <div key={index} className="flex flex-col sm:flex-row items-center gap-2 border border-slate-100 bg-slate-50 p-2 rounded-lg">
                    {/* Account selection */}
                    <div className="w-full sm:flex-1">
                      <select
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        value={entry.accountCode}
                        onChange={(e) => updateEntryLine(index, 'accountCode', e.target.value)}
                      >
                        {accountsList.map(acc => {
                          const code = acc.account_code || acc.code;
                          const name = acc.account_name || acc.name;
                          const type = acc.account_type || acc.type;
                          return (
                            <option key={code} value={code}>
                              {code} - {name} ({type})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Debit */}
                    <div className="w-full sm:w-36">
                      <div className="relative">
                        <span className="absolute left-2 top-2 text-[10px] text-slate-400 font-mono">Dr</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Debit (Rp)"
                          className="w-full pl-8 pr-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          value={entry.debit ? formatThousand(entry.debit) : ''}
                          onChange={(e) => updateEntryLine(index, 'debit', parseThousand(e.target.value))}
                        />
                      </div>
                    </div>

                    {/* Credit */}
                    <div className="w-full sm:w-36">
                      <div className="relative">
                        <span className="absolute left-2 top-2 text-[10px] text-slate-400 font-mono">Cr</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Kredit (Rp)"
                          className="w-full pl-8 pr-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          value={entry.credit ? formatThousand(entry.credit) : ''}
                          onChange={(e) => updateEntryLine(index, 'credit', parseThousand(e.target.value))}
                        />
                      </div>
                    </div>

                    {/* Trash */}
                    <button
                      type="button"
                      onClick={() => removeEntryLine(index)}
                      className="text-slate-400 hover:text-rose-500 p-1.5"
                      title="Hapus baris akun"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Form Balancing Bar */}
              <div className="bg-slate-100 rounded-lg p-3 border border-slate-200 flex flex-col sm:flex-row justify-between items-center text-xs">
                <div className="flex gap-4 font-mono font-bold text-slate-700">
                  <span>Total Debit: {formatRupiah(totalDebits)}</span>
                  <span>Total Kredit: {formatRupiah(totalCredits)}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-2 sm:mt-0">
                  {isBalanced ? (
                    <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Jurnal Seimbang (Balance)
                    </span>
                  ) : (
                    <span className="bg-rose-100 text-rose-800 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Tidak Seimbang
                    </span>
                  )}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg p-3">
                  {formError}
                </p>
              )}

              {/* Footer Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!isBalanced}
                  className={`font-bold px-4 py-2 rounded-lg text-xs transition-colors shadow-sm ${
                    isBalanced 
                      ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {editingTxId ? 'Simpan Perubahan' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Journal Table with scrollable area and sticky table headers */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[580px]">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_rgba(226,232,240,1)]">
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] font-bold uppercase tracking-wider font-mono">
                <th className="py-3 px-4 w-28 bg-slate-50">Tanggal</th>
                <th className="py-3 px-4 bg-slate-50">Keterangan Jurnal & Nama Akun</th>
                <th className="py-3 px-4 w-28 bg-slate-50">Referensi</th>
                <th className="py-3 px-4 text-right w-36 bg-slate-50">Debit (Rp)</th>
                <th className="py-3 px-4 text-right w-36 bg-slate-50">Kredit (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 text-sm">
                    Tidak ditemukan transaksi yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => (
                  <React.Fragment key={tx.id}>
                    {/* Header Row for Transaction Info */}
                    <tr className="bg-slate-50/50 text-[11px] font-medium text-slate-500">
                      <td className="py-2.5 px-4 font-mono">{tx.date}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-700">
                        {tx.description}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-400">{tx.reference || '-'}</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={() => handleEditClick(tx)}
                          className="inline-flex items-center gap-1 text-[10px] text-sky-600 hover:text-sky-800 font-bold bg-sky-50 hover:bg-sky-100 px-2.5 py-1.5 rounded border border-sky-200/50 transition-colors"
                          title="Edit transaksi"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </td>
                      <td></td>
                    </tr>
                    
                    {/* Line Items for Debit/Credit */}
                    {tx.entries.map((entry, idx) => {
                      const account = accountsList.find(a => (a.account_code || a.code) === entry.accountCode);
                      const isCredit = entry.credit > 0;
                      return (
                        <tr key={idx} className="hover:bg-slate-50/40 text-xs">
                          <td></td>
                          <td className="py-2 px-4 flex items-center">
                            <span className="font-mono text-slate-400 text-[10px] w-12 shrink-0">{entry.accountCode}</span>
                            <span className={`text-slate-800 ${isCredit ? 'pl-8 text-slate-500 italic font-medium' : 'font-semibold'}`}>
                              {account ? account.name : `Akun [${entry.accountCode}]`}
                            </span>
                          </td>
                          <td></td>
                          <td className="py-2 px-4 text-right font-mono text-slate-950 font-medium">
                            {entry.debit > 0 ? formatRupiah(entry.debit) : ''}
                          </td>
                          <td className="py-2 px-4 text-right font-mono text-slate-950 font-medium">
                            {entry.credit > 0 ? formatRupiah(entry.credit) : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Template Edit Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] overflow-y-auto animate-in fade-in duration-100">
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-100">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-md font-mono text-xs">#{editingTemplate.id}</span>
                  Atur Template Cepat Kustom
                </h4>
                <p className="text-[11px] text-slate-500">Konfigurasi nilai bawaan untuk mempercepat input jurnal transaksi</p>
              </div>
              <button 
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-base px-2"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Nama Template</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pembayaran Listrik"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={tempTemplateName}
                    onChange={(e) => setTempTemplateName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">No. Referensi Default (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Contoh: PLN-"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-mono"
                    value={tempTemplateRef}
                    onChange={(e) => setTempTemplateRef(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Keterangan / Deskripsi Default</label>
                <input
                  type="text"
                  placeholder="Contoh: Pembayaran tagihan listrik PLN kantor bulanan"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={tempTemplateDesc}
                  onChange={(e) => setTempTemplateDesc(e.target.value)}
                />
              </div>

              {/* Template Entry Lines */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wide">Rancangan Baris Jurnal Template</span>
                  <button
                    type="button"
                    onClick={addTempTemplateEntryLine}
                    className="text-[10px] text-sky-600 hover:underline font-bold flex items-center gap-1"
                  >
                    + Tambah Akun
                  </button>
                </div>

                {tempTemplateEntries.map((entry, index) => (
                  <div key={index} className="flex flex-col sm:flex-row items-center gap-2 border border-slate-100 bg-slate-50 p-2 rounded-lg">
                    {/* Account selection */}
                    <div className="w-full sm:flex-1">
                      <select
                        className="w-full px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs text-slate-800 focus:outline-none"
                        value={entry.accountCode}
                        onChange={(e) => updateTempTemplateEntryLine(index, 'accountCode', e.target.value)}
                      >
                        {accountsList.map(acc => {
                          const code = acc.account_code || acc.code;
                          const name = acc.account_name || acc.name;
                          const type = acc.account_type || acc.type;
                          return (
                            <option key={code} value={code}>
                              {code} - {name} ({type})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Debit */}
                    <div className="w-full sm:w-32">
                      <div className="relative">
                        <span className="absolute left-2 top-2 text-[10px] text-slate-400 font-mono">Dr</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Debit (Rp)"
                          className="w-full pl-8 pr-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono text-slate-800 focus:outline-none"
                          value={entry.debit ? formatThousand(entry.debit) : ''}
                          onChange={(e) => updateTempTemplateEntryLine(index, 'debit', parseThousand(e.target.value))}
                        />
                      </div>
                    </div>

                    {/* Credit */}
                    <div className="w-full sm:w-32">
                      <div className="relative">
                        <span className="absolute left-2 top-2 text-[10px] text-slate-400 font-mono">Cr</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Kredit (Rp)"
                          className="w-full pl-8 pr-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono text-slate-800 focus:outline-none"
                          value={entry.credit ? formatThousand(entry.credit) : ''}
                          onChange={(e) => updateTempTemplateEntryLine(index, 'credit', parseThousand(e.target.value))}
                        />
                      </div>
                    </div>

                    {/* Trash */}
                    <button
                      type="button"
                      onClick={() => removeTempTemplateEntryLine(index)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {templateError && (
                <p className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg p-2.5">
                  {templateError}
                </p>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-[11px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={saveCustomTemplate}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-1.5 rounded-lg text-[11px] shadow-sm"
              >
                Simpan Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
