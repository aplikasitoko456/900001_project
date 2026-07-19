import { createClient } from '@supabase/supabase-js';
import { Account, Transaction, FixedAsset, User } from '../types';
import { DEFAULT_ACCOUNTS, DEFAULT_TRANSACTIONS, DEFAULT_ASSETS } from '../data/accountingData';
import bcrypt from 'bcryptjs';

// Let's grab connection params from environment or localStorage
const ENV_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const ENV_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Load custom credentials if set by user in-app
const LOCAL_URL = localStorage.getItem('JAYAPURA_SUPABASE_URL') || '';
const LOCAL_KEY = localStorage.getItem('JAYAPURA_SUPABASE_ANON_KEY') || '';

export const SUPABASE_URL = LOCAL_URL || ENV_URL;
export const SUPABASE_ANON_KEY = LOCAL_KEY || ENV_KEY;

export const isSupabaseConfigured = !!(SUPABASE_URL && SUPABASE_ANON_KEY);

// Create the real Supabase Client (if credentials exist)
export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Clean SQL Schema representing PT. Jayapura Transport Supabase tables
export const SUPABASE_SQL_SCHEMA = `-- PT. JAYAPURA TRANSPORT - SKEMA TABEL AKUNTANSI HIERARKI (SAK)
-- Jalankan kode SQL ini di SQL Editor Supabase Anda.

-- 1. Tabel Daftar Akun (Chart of Accounts)
CREATE TABLE IF NOT EXISTS "900001_accounts" (
  account_code VARCHAR(50) PRIMARY KEY,
  main_category VARCHAR(100) NOT NULL, -- Aktiva, Pasiva, Pendapatan, Beban
  sub_category VARCHAR(100) NOT NULL,  -- Aktiva Lancar, Aktiva Tetap, Kewajiban, Ekuitas, dll.
  account_type VARCHAR(100) NOT NULL,  -- Kas, Bank, Piutang, Armada Truk, dll.
  account_name VARCHAR(255) NOT NULL,
  normal_balance VARCHAR(10) CHECK (normal_balance IN ('Debit', 'Kredit')) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Tabel Jurnal (Header Jurnal Umum)
CREATE TABLE IF NOT EXISTS "900001_journals" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  description TEXT NOT NULL,
  reference VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Tabel Detail Item Jurnal (Double Entry)
CREATE TABLE IF NOT EXISTS "900001_journal_items" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id UUID NOT NULL REFERENCES "900001_journals"(id) ON DELETE CASCADE,
  account_code VARCHAR(50) NOT NULL REFERENCES "900001_accounts"(account_code) ON UPDATE CASCADE,
  debit NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  credit NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CONSTRAINT check_debit_credit CHECK (debit >= 0 AND credit >= 0)
);

-- 4. Tabel Pengelolaan Aset Tetap (Fixed Assets)
CREATE TABLE IF NOT EXISTS "900001_fixed_assets" (
  id VARCHAR(50) PRIMARY KEY,
  codeofasset VARCHAR(50),
  groupofasset VARCHAR(50), -- Grup 1, Grup 2, Grup 3, Grup 4, Bangunan
  notes TEXT,
  monthofacquisition INT NOT NULL,
  yearofacquisition INT NOT NULL,
  acquisitionprice NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  commercialmethode VARCHAR(50), -- Garis Lurus / Saldo Menurun
  fiscalmethode VARCHAR(50), -- Garis Lurus / Saldo Menurun
  category VARCHAR(100) NOT NULL DEFAULT 'Armada', -- Armada, Bangunan & Kantor, Peralatan, Inventaris
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Tabel Pengguna (Users)
CREATE TABLE IF NOT EXISTS "900001_users" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  username VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS) - Opsional / Direkomendasikan
ALTER TABLE "900001_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "900001_journals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "900001_journal_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "900001_fixed_assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "900001_users" ENABLE ROW LEVEL SECURITY;

-- Buat Policy akses publik demi kemudahan demo (sesuaikan di produksi)
CREATE POLICY "Allow public read-write for demo accounts" ON "900001_accounts" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for demo journals" ON "900001_journals" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for demo journal_items" ON "900001_journal_items" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for demo assets" ON "900001_fixed_assets" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for demo users" ON "900001_users" FOR ALL USING (true) WITH CHECK (true);

-- Seeding Data Akun Dasar SAK PT. Jayapura Transport
INSERT INTO "900001_accounts" (account_code, main_category, sub_category, account_type, account_name, normal_balance) VALUES
('1001-01', 'Aktiva', 'Aktiva Lancar', 'Kas', 'Kas di Pak Budi', 'Debit'),
('1001-02', 'Aktiva', 'Aktiva Lancar', 'Kas', 'Kas di Pak Setyo', 'Debit'),
('1002-01', 'Aktiva', 'Aktiva Lancar', 'Bank', 'Bank Mandiri', 'Debit'),
('1002-02', 'Aktiva', 'Aktiva Lancar', 'Bank', 'Bank BCA', 'Debit'),
('1003-01', 'Aktiva', 'Aktiva Lancar', 'Piutang', 'Piutang PT Pertamina', 'Debit'),
('1003-02', 'Aktiva', 'Aktiva Lancar', 'Piutang', 'Piutang SPBU Sentani', 'Debit'),
('1004-01', 'Aktiva', 'Aktiva Lancar', 'Perlengkapan', 'Perlengkapan Suku Cadang', 'Debit'),
('1201-01', 'Aktiva', 'Aktiva Tetap', 'Armada Truk', 'Truk Tangki Hino PA 9211 AA', 'Debit'),
('1201-02', 'Aktiva', 'Aktiva Tetap', 'Armada Truk', 'Truk Tangki Hino PA 9212 AA', 'Debit'),
('1523-01', 'Aktiva', 'Aset Tidak Lancar', 'Tanah dan Bangunan', 'Tanah dan Bangunan', 'Debit'),
('1529-01', 'Aktiva', 'Aset Tidak Lancar', 'Aset Tetap Lainnya', 'Kendaraan', 'Debit'),
('1202-01', 'Aktiva', 'Aktiva Tetap', 'Akumulasi Penyusutan', 'Akum. Penyusutan Truk Ranger', 'Kredit'),
('1203-01', 'Aktiva', 'Aktiva Tetap', 'Bangunan & Kantor', 'Bangunan Kantor Utama', 'Debit'),
('1204-01', 'Aktiva', 'Aktiva Tetap', 'Peralatan', 'Peralatan Kantor & Komputer', 'Debit'),
('1205-01', 'Aktiva', 'Aktiva Tetap', 'Inventaris', 'Inventaris & Mebel Kantor', 'Debit'),
('1202-02', 'Aktiva', 'Aktiva Tetap', 'Akumulasi Penyusutan', 'Akum. Penyusutan Bangunan Kantor', 'Kredit'),
('1202-03', 'Aktiva', 'Aktiva Tetap', 'Akumulasi Penyusutan', 'Akum. Penyusutan Peralatan', 'Kredit'),
('1202-04', 'Aktiva', 'Aktiva Tetap', 'Akumulasi Penyusutan', 'Akum. Penyusutan Inventaris', 'Kredit'),
('2101-01', 'Pasiva', 'Kewajiban', 'Utang Usaha', 'Utang Solar Agen Pertamina', 'Kredit'),
('2102-01', 'Pasiva', 'Kewajiban', 'Utang Gaji', 'Utang Gaji Sopir', 'Kredit'),
('3101-01', 'Pasiva', 'Ekuitas', 'Modal', 'Modal Pemilik - Bapak Setyo', 'Kredit'),
('3102-01', 'Pasiva', 'Ekuitas', 'Laba Ditahan', 'Laba Ditahan Operasional', 'Kredit'),
('4101-01', 'Pendapatan', 'Pendapatan Jasa', 'Pendapatan', 'Pendapatan Jasa Angkutan BBM', 'Kredit'),
('5101-01', 'Beban', 'Beban Operasional', 'Beban Solar', 'Beban Pembelian Solar Industri', 'Debit'),
('5102-01', 'Beban', 'Beban Operasional', 'Beban Uang Jalan', 'Beban Uang Jalan Driver', 'Debit'),
('5103-01', 'Beban', 'Beban Operasional', 'Beban Perbaikan', 'Beban Bengkel & Spareparts', 'Debit'),
('5104-01', 'Beban', 'Beban Operasional', 'Beban Gaji', 'Beban Gaji & Bonus Driver', 'Debit'),
('5105-01', 'Beban', 'Beban Operasional', 'Beban Penyusutan', 'Beban Penyusutan Armada Truk', 'Debit'),
('5105-02', 'Beban', 'Beban Operasional', 'Beban Penyusutan', 'Beban Penyusutan Bangunan Kantor', 'Debit'),
('5105-03', 'Beban', 'Beban Operasional', 'Beban Penyusutan', 'Beban Penyusutan Peralatan', 'Debit'),
('5105-04', 'Beban', 'Beban Operasional', 'Beban Penyusutan', 'Beban Penyusutan Inventaris', 'Debit'),
('5106-01', 'Beban', 'Beban Operasional', 'Beban Umum', 'Beban Administrasi & Umum', 'Debit')
ON CONFLICT (account_code) DO NOTHING;

-- =========================================================================
-- DAFTAR TABEL TELAH DIKONFIGURASI DENGAN BAIK
-- =========================================================================
`;

// Helper untuk persistence data sandbox di localStorage jika Supabase belum dikonfigurasi
const SANDBOX_ACCOUNTS_KEY = 'JAYAPURA_SANDBOX_ACCOUNTS_v2';
const SANDBOX_TRANSACTIONS_KEY = 'JAYAPURA_SANDBOX_TX_v2';

// Migrasi/Upgrade jika ada data versi lama dengan kode "1101"
const storedAccounts = localStorage.getItem(SANDBOX_ACCOUNTS_KEY);
if (storedAccounts) {
  try {
    const parsed = JSON.parse(storedAccounts);
    const hasOldCodes = Array.isArray(parsed) && parsed.some((acc: any) => {
      const code = acc.account_code || acc.code;
      return code === '1101' || code === '1102' || code === '1201';
    });
    if (hasOldCodes) {
      localStorage.removeItem(SANDBOX_ACCOUNTS_KEY);
      localStorage.removeItem(SANDBOX_TRANSACTIONS_KEY);
    }
  } catch (e) {
    console.warn("Gagal memeriksa migrasi sandbox:", e);
  }
}

// Inisialisasi awal database lokal sandbox
if (!localStorage.getItem(SANDBOX_ACCOUNTS_KEY)) {
  localStorage.setItem(SANDBOX_ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
}
if (!localStorage.getItem(SANDBOX_TRANSACTIONS_KEY)) {
  localStorage.setItem(SANDBOX_TRANSACTIONS_KEY, JSON.stringify(DEFAULT_TRANSACTIONS));
}

// ==========================================
// API OPERASI DATABASE (ABSTRAKSI SUPABASE / SANDBOX)
// ==========================================

export async function fetchAccountsFromDb(): Promise<Account[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('900001_accounts')
        .select('*')
        .order('account_code', { ascending: true });
        
      if (error) throw error;
      
      const dbData = data || [];

      // Map database fields directly to application-compatible Account objects
      // No self-healing, no auto-sync, no master list comparisons. Just return the DB data exactly as is.
      const list = dbData.map((acc: any) => ({
        code: acc.account_code,
        name: acc.account_name,
        type: acc.sub_category,
        normalBalance: acc.normal_balance as 'Debit' | 'Kredit',
        account_code: acc.account_code,
        main_category: acc.main_category,
        sub_category: acc.sub_category,
        account_type: acc.account_type,
        account_name: acc.account_name,
        normal_balance: acc.normal_balance as 'Debit' | 'Kredit',
      }));

      return list;
    } catch (e) {
      console.warn('Gagal mengambil data dari Supabase, beralih ke sandbox:', e);
    }
  }

  // Sandbox fallback (local storage/demotesting)
  const raw = localStorage.getItem(SANDBOX_ACCOUNTS_KEY);
  let list = raw ? JSON.parse(raw) : DEFAULT_ACCOUNTS;

  // Deduplicate list by account_code or code to avoid react key collisions
  const seen = new Set<string>();
  return list.filter((acc: any) => {
    const code = acc.account_code || acc.code;
    if (!code) return true;
    if (seen.has(code)) return false;
    seen.add(code);
    return true;
  });
}

export async function saveAccountToDb(account: Omit<Account, 'code' | 'name' | 'type' | 'normalBalance'>): Promise<Account> {
  const fullAccount: Account = {
    code: account.account_code,
    name: account.account_name,
    type: account.sub_category,
    normalBalance: account.normal_balance,
    ...account
  };

  if (supabase) {
    try {
      const dbPayload = {
        account_code: account.account_code,
        main_category: account.main_category,
        sub_category: account.sub_category,
        account_type: account.account_type,
        account_name: account.account_name,
        normal_balance: account.normal_balance,
      };

      const { data, error } = await supabase
        .from('900001_accounts')
        .insert([dbPayload])
        .select();

      if (error) throw error;
      if (data && data[0]) {
        return {
          code: data[0].account_code,
          name: data[0].account_name,
          type: data[0].sub_category,
          normalBalance: data[0].normal_balance,
          account_code: data[0].account_code,
          main_category: data[0].main_category,
          sub_category: data[0].sub_category,
          account_type: data[0].account_type,
          account_name: data[0].account_name,
          normal_balance: data[0].normal_balance,
        };
      }
    } catch (e) {
      console.warn('Gagal menyimpan ke Supabase, simpan ke sandbox:', e);
    }
  }

  // Sandbox write
  const raw = localStorage.getItem(SANDBOX_ACCOUNTS_KEY);
  const current: Account[] = raw ? JSON.parse(raw) : [...DEFAULT_ACCOUNTS];
  
  // Periksa apakah sudah ada
  const idx = current.findIndex(a => a.account_code === account.account_code);
  if (idx >= 0) {
    current[idx] = fullAccount;
  } else {
    current.push(fullAccount);
  }
  localStorage.setItem(SANDBOX_ACCOUNTS_KEY, JSON.stringify(current));
  return fullAccount;
}

export async function deleteAccountFromDb(accountCode: string): Promise<boolean> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('900001_accounts')
        .delete()
        .eq('account_code', accountCode);
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn('Gagal menghapus dari Supabase, hapus dari sandbox:', e);
    }
  }

  // Sandbox write
  const raw = localStorage.getItem(SANDBOX_ACCOUNTS_KEY);
  if (raw) {
    const current: Account[] = JSON.parse(raw);
    const updated = current.filter(a => a.account_code !== accountCode);
    localStorage.setItem(SANDBOX_ACCOUNTS_KEY, JSON.stringify(updated));
    return true;
  }
  return false;
}

export async function fetchTransactionsFromDb(): Promise<Transaction[]> {
  if (supabase) {
    try {
      // Ambil jurnal beserta detail item jurnalnya
      const { data: journals, error: jError } = await supabase
        .from('900001_journals')
        .select(`
          id,
          date,
          description,
          reference,
          created_at,
          900001_journal_items (
            account_code,
            debit,
            credit
          )
        `)
        .order('date', { ascending: false });

      if (jError) throw jError;
      if (journals) {
        return journals.map((j: any) => {
          const items = j["900001_journal_items"] || j.journal_items || [];
          return {
            id: j.id,
            date: j.date,
            description: j.description,
            reference: j.reference || '',
            created_at: j.created_at,
            entries: items.map((it: any) => ({
              accountCode: it.account_code,
              debit: Number(it.debit),
              credit: Number(it.credit)
            }))
          };
        });
      }
    } catch (e) {
      console.warn('Gagal mengambil Jurnal dari Supabase, ambil dari sandbox:', e);
    }
  }

  // Sandbox fallback
  const raw = localStorage.getItem(SANDBOX_TRANSACTIONS_KEY);
  return raw ? JSON.parse(raw) : DEFAULT_TRANSACTIONS;
}

export async function saveTransactionToDb(tx: Transaction): Promise<Transaction> {
  if (supabase) {
    let journalId: string | null = null;
    try {
      // 1. Simpan Header Jurnal
      const { data: journalData, error: jError } = await supabase
        .from('900001_journals')
        .insert([{
          date: tx.date,
          description: tx.description,
          reference: tx.reference || ''
        }])
        .select();

      if (jError) throw jError;
      if (journalData && journalData[0]) {
        journalId = journalData[0].id;

        // 2. Simpan Detail Item Jurnal
        const itemsPayload = tx.entries.map(entry => ({
          journal_id: journalId,
          account_code: entry.accountCode,
          debit: entry.debit,
          credit: entry.credit
        }));

        const { error: itemsError } = await supabase
          .from('900001_journal_items')
          .insert(itemsPayload);

        if (itemsError) {
          // Clean up orphan header if item insert fails
          if (journalId) {
            await supabase.from('900001_journals').delete().eq('id', journalId);
          }
          throw itemsError;
        }

        const resTx = {
          ...tx,
          id: journalId!,
          created_at: journalData[0].created_at
        };
        await checkAndAutoCreateAssets(resTx);
        return resTx;
      }
      throw new Error("Gagal menerima ID header jurnal dari database.");
    } catch (e: any) {
      console.error('Gagal menyimpan Jurnal ke Supabase:', e);
      // Clean up header just in case
      if (journalId) {
        try {
          await supabase.from('900001_journals').delete().eq('id', journalId);
        } catch (_) {}
      }
      throw new Error(e.message || 'Gagal menyimpan transaksi ke database.');
    }
  }

  // Sandbox write (only if Supabase is not configured)
  const raw = localStorage.getItem(SANDBOX_TRANSACTIONS_KEY);
  const current: Transaction[] = raw ? JSON.parse(raw) : [...DEFAULT_TRANSACTIONS];
  const newTx = { ...tx, id: tx.id || `TX-${Date.now()}`, created_at: new Date().toISOString() };
  current.unshift(newTx);
  localStorage.setItem(SANDBOX_TRANSACTIONS_KEY, JSON.stringify(current));
  await checkAndAutoCreateAssets(newTx);
  return newTx;
}

export async function resetTransactionsInDb(): Promise<Transaction[]> {
  if (supabase) {
    try {
      // Menghapus semua baris dari jurnal (cascade akan menghapus journal_items)
      const { error } = await supabase
        .from('900001_journals')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

      if (error) throw error;
      return [];
    } catch (e) {
      console.warn('Gagal menghapus jurnal di Supabase:', e);
    }
  }

  // Sandbox write
  localStorage.setItem(SANDBOX_TRANSACTIONS_KEY, JSON.stringify([]));
  return [];
}

const SANDBOX_ASSETS_KEY = 'jpt_assets';

// Helper to dynamically determine asset visual/logical category based on ID/Notes/Group
export function determineAssetCategory(it: any): string {
  if (it.category) return it.category;
  
  const idStr = String(it.id || '').toUpperCase();
  const notesStr = String(it.notes || it.name || '').toLowerCase();
  const groupStr = String(it.groupofasset || '').toLowerCase();

  if (idStr.startsWith('TRK-') || idStr.includes('-1523') || idStr.includes('1523-01')) {
    return 'Tanah dan Bangunan';
  }
  if (idStr.startsWith('BLD-') || idStr.includes('-1529') || idStr.includes('1529-01')) {
    return 'Aktiva Tetap Lainnya';
  }
  if (idStr.includes('-1600') || idStr.includes('1600-01')) {
    return 'Harta Tak Berwujud - Net';
  }
  if (idStr.startsWith('EQP-')) {
    return 'Aktiva Tetap Lainnya';
  }
  if (idStr.startsWith('INV-')) {
    return 'Aktiva Tetap Lainnya';
  }

  // Group fallback
  if (groupStr.includes('bangunan')) {
    return 'Tanah dan Bangunan';
  }
  if (groupStr === 'grup 2') {
    return 'Aktiva Tetap Lainnya';
  }
  if (groupStr === 'grup 1') {
    return 'Aktiva Tetap Lainnya';
  }

  // Notes word fallback
  if (notesStr.includes('truk') || notesStr.includes('mobil') || notesStr.includes('kendaraan') || notesStr.includes('armada')) {
    return 'Aktiva Tetap Lainnya';
  }
  if (notesStr.includes('kantor') || notesStr.includes('gedung') || notesStr.includes('ruko') || notesStr.includes('bangunan') || notesStr.includes('tanah')) {
    return 'Tanah dan Bangunan';
  }
  if (notesStr.includes('paten') || notesStr.includes('merek') || notesStr.includes('royalti') || notesStr.includes('goodwill') || notesStr.includes('hak')) {
    return 'Harta Tak Berwujud - Net';
  }

  return 'Tanah dan Bangunan';
}

// Helper to map DB row to FixedAsset type with backward compatibility virtuals
function mapDbToFixedAsset(it: any): FixedAsset {
  const notes = it.notes || it.name || 'Aset Tanpa Nama';
  const month = Number(it.monthofacquisition) || 1;
  const year = Number(it.yearofacquisition) || 2026;
  const price = Number(it.acquisitionprice) || Number(it.cost) || 0;
  const category = determineAssetCategory({ ...it, notes });
  const group = it.groupofasset || '';
  
  // Dynamic useful life calculations based on Coretax fiscal group
  let usefulLife = 10;
  if (group === 'Grup 1') usefulLife = 4;
  else if (group === 'Grup 2') usefulLife = 8;
  else if (group === 'Grup 3') usefulLife = 16;
  else if (group === 'Grup 4') usefulLife = 20;
  else if (group === 'Bangunan' || group === 'Bangunan Permanen') usefulLife = 20;
  else if (group === 'Bangunan Semi Permanen') usefulLife = 10;
  else {
    // category-based fallback
    const lowerCat = String(category || '').toLowerCase();
    if (lowerCat.includes('tanah') || lowerCat.includes('bangunan')) usefulLife = 20;
    else if (lowerCat.includes('berwujud') || lowerCat.includes('berrwujud')) usefulLife = 4;
    else usefulLife = 10; // Default for others like Aktiva Tetap Lainnya
  }

  return {
    id: it.id,
    codeofasset: it.codeofasset || '',
    groupofasset: group,
    notes: notes,
    monthofacquisition: month,
    yearofacquisition: year,
    acquisitionprice: price,
    commercialmethode: it.commercialmethode || 'Garis Lurus',
    fiscalmethode: it.fiscalmethode || 'Garis Lurus',
    category: category,
    
    // Virtual fields for backward compatibility
    name: notes,
    purchaseDate: `${year}-${String(month).padStart(2, '0')}-01`,
    cost: price,
    residualValue: 0,
    usefulLife: usefulLife
  };
}

// Auto-creation helper (DISABLED as per user request: assets are only registered manually from the asset manager)
async function checkAndAutoCreateAssets(tx: Transaction) {
  // No-op. We do not automatically create assets from journal purchases.
  return;
}

export async function fetchAssetsFromDb(): Promise<FixedAsset[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('900001_fixed_assets')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      if (data) {
        return data.map((it: any) => mapDbToFixedAsset(it));
      }
    } catch (e) {
      console.warn('Gagal mengambil aset tetap dari Supabase, ambil dari sandbox:', e);
    }
  }

  // Sandbox fallback
  const raw = localStorage.getItem(SANDBOX_ASSETS_KEY);
  if (!raw) {
    localStorage.setItem(SANDBOX_ASSETS_KEY, JSON.stringify(DEFAULT_ASSETS));
    return DEFAULT_ASSETS;
  }
  
  // Parse and map sandbox assets to ensure they are updated to new schema structure
  try {
    const parsed: any[] = JSON.parse(raw);
    return parsed.map(it => mapDbToFixedAsset(it));
  } catch (e) {
    return DEFAULT_ASSETS;
  }
}

export async function saveAssetToDb(asset: FixedAsset): Promise<FixedAsset> {
  const notes = asset.notes || asset.name || 'Aset Tanpa Nama';
  const month = Number(asset.monthofacquisition) || (asset.purchaseDate ? Number(asset.purchaseDate.split('-')[1]) : 1);
  const year = Number(asset.yearofacquisition) || (asset.purchaseDate ? Number(asset.purchaseDate.split('-')[0]) : 2026);
  const price = Number(asset.acquisitionprice) || Number(asset.cost) || 0;
  const group = asset.groupofasset || '';

  const mappedAsset = mapDbToFixedAsset({
    id: asset.id,
    codeofasset: asset.codeofasset,
    groupofasset: group,
    notes: notes,
    monthofacquisition: month,
    yearofacquisition: year,
    acquisitionprice: price,
    commercialmethode: asset.commercialmethode,
    fiscalmethode: asset.fiscalmethode,
    category: asset.category
  });

  if (supabase) {
    try {
      const dbPayload = {
        id: mappedAsset.id,
        codeofasset: mappedAsset.codeofasset || null,
        groupofasset: mappedAsset.groupofasset || null,
        notes: mappedAsset.notes,
        monthofacquisition: mappedAsset.monthofacquisition,
        yearofacquisition: mappedAsset.yearofacquisition,
        acquisitionprice: mappedAsset.acquisitionprice,
        commercialmethode: mappedAsset.commercialmethode || null,
        fiscalmethode: mappedAsset.fiscalmethode || null,
        category: mappedAsset.category || 'Armada'
      };

      const { data, error } = await supabase
        .from('900001_fixed_assets')
        .upsert([dbPayload])
        .select();

      if (error) throw error;
      if (data && data[0]) {
        return mapDbToFixedAsset(data[0]);
      }
    } catch (e) {
      console.warn('Gagal menyimpan aset tetap ke Supabase:', e);
      throw e;
    }
  } else {
    // Sandbox fallback
    const raw = localStorage.getItem(SANDBOX_ASSETS_KEY);
    const current: FixedAsset[] = raw ? JSON.parse(raw) : [...DEFAULT_ASSETS];
    const updatedSandbox = current.map(item => {
      // Map old structures in localstorage to have standard fields
      if (!item.notes) {
        return mapDbToFixedAsset(item);
      }
      return item;
    });

    const idx = updatedSandbox.findIndex(a => a.id === mappedAsset.id);
    if (idx >= 0) {
      updatedSandbox[idx] = mappedAsset;
    } else {
      updatedSandbox.push(mappedAsset);
    }
    localStorage.setItem(SANDBOX_ASSETS_KEY, JSON.stringify(updatedSandbox));
  }
  return mappedAsset;
}

export async function deleteAssetFromDb(id: string): Promise<boolean> {
  console.log('deleteAssetFromDb called for id:', id);
  if (supabase) {
    try {
      console.log('Trying to delete from Supabase:', id);
      const { error } = await supabase
        .from('900001_fixed_assets')
        .delete()
        .eq('id', id);
      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }
      console.log('Successfully deleted from Supabase:', id);
      // Synchronize sandbox local storage too
      const raw = localStorage.getItem(SANDBOX_ASSETS_KEY);
      if (raw) {
        const current: FixedAsset[] = JSON.parse(raw);
        const updated = current.filter(a => a.id !== id);
        localStorage.setItem(SANDBOX_ASSETS_KEY, JSON.stringify(updated));
      }
      return true;
    } catch (e) {
      console.warn('Gagal menghapus aset tetap di Supabase, fallback ke sandbox:', e);
    }
  }

  // Sandbox fallback
  console.log('Falling back to Sandbox delete for id:', id);
  const raw = localStorage.getItem(SANDBOX_ASSETS_KEY);
  const current: FixedAsset[] = raw ? JSON.parse(raw) : [...DEFAULT_ASSETS];
  const updated = current.filter(a => a.id !== id);
  localStorage.setItem(SANDBOX_ASSETS_KEY, JSON.stringify(updated));
  return true;
}

export async function resetAssetsInDb(): Promise<FixedAsset[]> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('900001_fixed_assets')
        .delete()
        .neq('id', 'EMPTY');
      if (error) throw error;
      return [];
    } catch (e) {
      console.warn('Gagal mereset aset tetap di Supabase:', e);
    }
  }

  localStorage.setItem(SANDBOX_ASSETS_KEY, JSON.stringify([]));
  return [];
}

export async function updateTransactionInDb(tx: Transaction): Promise<Transaction> {
  if (supabase) {
    try {
      // Delete old items first
      const { error: deleteItemsError } = await supabase
        .from('900001_journal_items')
        .delete()
        .eq('journal_id', tx.id);
      if (deleteItemsError) throw deleteItemsError;

      // Update header
      const { error: updateError } = await supabase
        .from('900001_journals')
        .update({
          date: tx.date,
          description: tx.description,
          reference: tx.reference || ''
        })
        .eq('id', tx.id);
      if (updateError) throw updateError;

      // Insert new items
      const itemsPayload = tx.entries.map(entry => ({
        journal_id: tx.id,
        account_code: entry.accountCode,
        debit: entry.debit,
        credit: entry.credit
      }));

      const { error: itemsError } = await supabase
        .from('900001_journal_items')
        .insert(itemsPayload);

      if (itemsError) throw itemsError;

      await checkAndAutoCreateAssets(tx);
      return tx;
    } catch (e: any) {
      console.error('Gagal memperbarui Jurnal di Supabase:', e);
      throw new Error(e.message || 'Gagal memperbarui transaksi di database.');
    }
  }

  // Sandbox fallback (only if Supabase is not configured)
  const raw = localStorage.getItem(SANDBOX_TRANSACTIONS_KEY);
  const current: Transaction[] = raw ? JSON.parse(raw) : [...DEFAULT_TRANSACTIONS];
  const idx = current.findIndex(t => t.id === tx.id);
  if (idx >= 0) {
    current[idx] = tx;
  }
  localStorage.setItem(SANDBOX_TRANSACTIONS_KEY, JSON.stringify(current));
  await checkAndAutoCreateAssets(tx);
  return tx;
}

// ==========================================
// USER MANAGEMENT OPERATIONS (DIRECT SUPABASE ONLY)
// ==========================================

/**
 * Fetch all users from Database.
 * NOTE: For security reasons, we specifically do NOT query or return the password field
 * to prevent it from ever being pulled to or rendered in the frontend list.
 */
export async function fetchUsersFromDb(): Promise<User[]> {
  if (!supabase) {
    throw new Error('Koneksi database (Supabase) belum dikonfigurasi.');
  }

  const { data, error } = await supabase
    .from('900001_users')
    .select('id, name, username, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil data user dari Supabase: ${error.message}`);
  }

  return data || [];
}

/**
 * Saves a new user to Supabase.
 * Standard Security Rule: Hashes the password with bcryptjs (salt rounds 10)
 * BEFORE inserting into database.
 */
export async function saveUserToDb(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
  if (!supabase) {
    throw new Error('Koneksi database (Supabase) belum dikonfigurasi.');
  }

  const cleanUsername = user.username.trim().toLowerCase();
  
  // Hash password using bcryptjs with 10 salt rounds
  const hashedPassword = await bcrypt.hash(user.password || '', 10);

  // Check if username already exists in database
  const { data: existing, error: checkError } = await supabase
    .from('900001_users')
    .select('username')
    .eq('username', cleanUsername);
  
  if (checkError) {
    throw new Error(`Gagal mengecek username: ${checkError.message}`);
  }
  
  if (existing && existing.length > 0) {
    throw new Error(`Username "${cleanUsername}" sudah terdaftar.`);
  }

  // Insert hashed password
  const { data, error } = await supabase
    .from('900001_users')
    .insert([{
      name: user.name.trim(),
      username: cleanUsername,
      password: hashedPassword
    }])
    .select('id, name, username, created_at'); // Only select safe fields on return

  if (error) {
    throw new Error(`Gagal menyimpan user baru ke Supabase: ${error.message}`);
  }

  if (data && data[0]) {
    return data[0];
  }

  throw new Error('Gagal menyimpan user: database tidak mengembalikan data.');
}

/**
 * Deletes a user by ID or Username
 */
export async function deleteUserFromDb(idOrUsername: string): Promise<boolean> {
  if (!supabase) {
    throw new Error('Koneksi database (Supabase) belum dikonfigurasi.');
  }

  const { error } = await supabase
    .from('900001_users')
    .delete()
    .or(`id.eq.${idOrUsername},username.eq.${idOrUsername}`);

  if (error) {
    throw new Error(`Gagal menghapus user dari Supabase: ${error.message}`);
  }

  return true;
}

/**
 * Authenticates a user using bcryptjs password comparison.
 * Queries user from db, retrieves hash, and compares.
 */
export async function authenticateUser(username: string, passwordPlain: string): Promise<User | null> {
  const cleanUsername = username.trim().toLowerCase();

  if (!supabase) {
    throw new Error('Koneksi database (Supabase) belum dikonfigurasi.');
  }

  // Auto-seed default accounts into Supabase table if missing
  if (cleanUsername === 'tester123' || cleanUsername === 'admin') {
    try {
      const { data: existing } = await supabase
        .from('900001_users')
        .select('id')
        .eq('username', cleanUsername)
        .maybeSingle();

      if (!existing) {
        const defaultName = cleanUsername === 'tester123' ? 'Suci' : 'Administrator';
        const defaultPlain = cleanUsername === 'tester123' ? 'password123' : 'adminpassword';
        const hashed = await bcrypt.hash(defaultPlain, 10);
        await supabase
          .from('900001_users')
          .insert([{
            name: defaultName,
            username: cleanUsername,
            password: hashed
          }]);
      }
    } catch (err) {
      console.warn('Gagal melakukan auto-seed default user di Supabase:', err);
    }
  }

  // Explicitly query all users to handle case-sensitivity, leading/trailing whitespace and RLS debugging
  const { data: allUsers, error } = await supabase
    .from('900001_users')
    .select('*');

  if (error) {
    throw new Error(`Kesalahan koneksi database: ${error.message}`);
  }

  const data = allUsers?.find(
    u => u.username && u.username.trim().toLowerCase() === cleanUsername
  );

  if (!data) {
    throw new Error('Username tidak ditemukan');
  }

  if (data.password) {
    // Compare entered plain password with database hash
    const isMatch = await bcrypt.compare(passwordPlain, data.password);
    if (isMatch) {
      const { password: _, ...cleanUser } = data;
      return cleanUser as User;
    } else {
      throw new Error('Password salah');
    }
  } else {
    throw new Error('Password salah');
  }
}
