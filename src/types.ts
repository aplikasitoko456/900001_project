export interface Account {
  code: string; // Map internally to account_code
  name: string; // Map internally to account_name
  type: string; // Backward compatibility, map to sub_category
  normalBalance: 'Debit' | 'Kredit'; // Map internally to normal_balance

  // Extended Supabase Database fields
  account_code: string;
  main_category: string; // e.g., 'Aktiva', 'Pasiva', 'Pendapatan', 'Beban'
  sub_category: string;  // e.g., 'Aktiva Lancar', 'Aktiva Tetap', 'Kewajiban', 'Ekuitas'
  account_type: string;  // e.g., 'Kas', 'Bank', 'Piutang', 'Perlengkapan', 'Armada Truk', 'Akumulasi Penyusutan', 'Utang', 'Modal'
  account_name: string;
  normal_balance: 'Debit' | 'Kredit';
}

export interface JournalEntryLine {
  accountCode: string;
  debit: number;
  credit: number;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  entries: JournalEntryLine[];
  reference?: string; // Optional reference, e.g. "Pertamina", "Solar Invoice #1"
  created_at?: string;
}

export interface FixedAsset {
  id: string;
  codeofasset?: string; // Kode unik pengenal aset Coretax
  groupofasset?: string; // Grup Aset Fiskal (Grup 1, Grup 2, Grup 3, Grup 4, Bangunan, dll)
  notes: string; // Keterangan/deskripsi aset (pengganti name)
  monthofacquisition: number; // Bulan perolehan (1-12)
  yearofacquisition: number; // Tahun perolehan (YYYY)
  acquisitionprice: number; // Harga perolehan aset (pengganti cost)
  commercialmethode?: string; // Metode penyusutan komersial (Garis Lurus / Saldo Menurun)
  fiscalmethode?: string; // Metode penyusutan fiskal (Garis Lurus / Saldo Menurun)
  category?: string;

  // Backwards compatibility virtual properties mapped in frontend
  name: string;
  purchaseDate: string;
  cost: number;
  residualValue: number;
  usefulLife: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedAction?: {
    type: 'add_transaction';
    payload: {
      date: string;
      description: string;
      entries: JournalEntryLine[];
    };
  };
}

export interface User {
  id?: string;
  name: string;
  username: string;
  password?: string;
  created_at?: string;
}
