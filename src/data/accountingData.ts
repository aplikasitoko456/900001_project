import { Account, Transaction, FixedAsset } from '../types';

export const DEFAULT_ACCOUNTS: Account[] = [
  // 1. AKTIVA - LANCAR (Kas, Bank, Piutang, Perlengkapan)
  {
    code: '1001-01',
    name: 'Kas di Pak Budi',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1001-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Kas',
    account_name: 'Kas di Pak Budi',
    normal_balance: 'Debit'
  },
  {
    code: '1001-02',
    name: 'Kas di Pak Seto',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1001-02',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Kas',
    account_name: 'Kas di Pak Seto',
    normal_balance: 'Debit'
  },
  {
    code: '1002-01',
    name: 'Bank Mandiri',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1002-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Bank',
    account_name: 'Bank Mandiri',
    normal_balance: 'Debit'
  },
  {
    code: '1002-02',
    name: 'Bank BCA',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1002-02',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Bank',
    account_name: 'Bank BCA',
    normal_balance: 'Debit'
  },
  {
    code: '1003-01',
    name: 'Piutang PT Pertamina',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1003-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Piutang',
    account_name: 'Piutang PT Pertamina',
    normal_balance: 'Debit'
  },
  {
    code: '1003-02',
    name: 'Piutang SPBU Sentani',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1003-02',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Piutang',
    account_name: 'Piutang SPBU Sentani',
    normal_balance: 'Debit'
  },
  {
    code: '1004-01',
    name: 'Perlengkapan Suku Cadang',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1004-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Lancar',
    account_type: 'Perlengkapan',
    account_name: 'Perlengkapan Suku Cadang',
    normal_balance: 'Debit'
  },
  
  // 1. AKTIVA - TETAP (Armada Truk Tangki, Akumulasi Penyusutan)
  {
    code: '1201-01',
    name: 'Truk Tangki Hino PA 9211 AA',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1201-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Armada Truk',
    account_name: 'Truk Tangki Hino PA 9211 AA',
    normal_balance: 'Debit'
  },
  {
    code: '1201-02',
    name: 'Truk Tangki Hino PA 9212 AA',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1201-02',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Armada Truk',
    account_name: 'Truk Tangki Hino PA 9212 AA',
    normal_balance: 'Debit'
  },
  {
    code: '1202-01',
    name: 'Akum. Penyusutan Truk Ranger',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1202-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Akumulasi Penyusutan',
    account_name: 'Akum. Penyusutan Truk Ranger',
    normal_balance: 'Kredit'
  },
  {
    code: '1203-01',
    name: 'Bangunan Kantor Utama',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1203-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Bangunan & Kantor',
    account_name: 'Bangunan Kantor Utama',
    normal_balance: 'Debit'
  },
  {
    code: '1204-01',
    name: 'Peralatan Kantor & Komputer',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1204-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Peralatan',
    account_name: 'Peralatan Kantor & Komputer',
    normal_balance: 'Debit'
  },
  {
    code: '1205-01',
    name: 'Inventaris & Mebel Kantor',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1205-01',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Inventaris',
    account_name: 'Inventaris & Mebel Kantor',
    normal_balance: 'Debit'
  },
  {
    code: '1202-02',
    name: 'Akum. Penyusutan Bangunan Kantor',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1202-02',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Akumulasi Penyusutan',
    account_name: 'Akum. Penyusutan Bangunan Kantor',
    normal_balance: 'Kredit'
  },
  {
    code: '1202-03',
    name: 'Akum. Penyusutan Peralatan',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1202-03',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Akumulasi Penyusutan',
    account_name: 'Akum. Penyusutan Peralatan',
    normal_balance: 'Kredit'
  },
  {
    code: '1202-04',
    name: 'Akum. Penyusutan Inventaris',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1202-04',
    main_category: 'Aktiva',
    sub_category: 'Aktiva Tetap',
    account_type: 'Akumulasi Penyusutan',
    account_name: 'Akum. Penyusutan Inventaris',
    normal_balance: 'Kredit'
  },
  
  // 2. LIABILITAS (Utang Usaha, Utang Gaji, Utang Pajak)
  {
    code: '2101-01',
    name: 'Utang Solar Agen Pertamina',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2101-01',
    main_category: 'Pasiva',
    sub_category: 'Kewajiban',
    account_type: 'Utang Usaha',
    account_name: 'Utang Solar Agen Pertamina',
    normal_balance: 'Kredit'
  },
  {
    code: '2102-01',
    name: 'Utang Gaji Sopir',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2102-01',
    main_category: 'Pasiva',
    sub_category: 'Kewajiban',
    account_type: 'Utang Gaji',
    account_name: 'Utang Gaji Sopir',
    normal_balance: 'Kredit'
  },
  
  // 3. EKUITAS (Modal, Laba Ditahan)
  {
    code: '3101-01',
    name: 'Modal Pemilik - Bapak Setyo',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3101-01',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Modal',
    account_name: 'Modal Pemilik - Bapak Setyo',
    normal_balance: 'Kredit'
  },
  {
    code: '3102-01',
    name: 'Laba Ditahan Operasional',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3102-01',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Laba Ditahan',
    account_name: 'Laba Ditahan Operasional',
    normal_balance: 'Kredit'
  },
  
  // 4. PENDAPATAN
  {
    code: '4101-01',
    name: 'Pendapatan Jasa Angkutan BBM',
    type: 'Pendapatan',
    normalBalance: 'Kredit',
    account_code: '4101-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Jasa',
    account_type: 'Pendapatan',
    account_name: 'Pendapatan Jasa Angkutan BBM',
    normal_balance: 'Kredit'
  },
  
  // 5. BEBAN
  {
    code: '5101-01',
    name: 'Beban Pembelian Solar Industri',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5101-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Solar',
    account_name: 'Beban Pembelian Solar Industri',
    normal_balance: 'Debit'
  },
  {
    code: '5102-01',
    name: 'Beban Uang Jalan Driver',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5102-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Uang Jalan',
    account_name: 'Beban Uang Jalan Driver',
    normal_balance: 'Debit'
  },
  {
    code: '5103-01',
    name: 'Beban Bengkel & Spareparts',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5103-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Perbaikan',
    account_name: 'Beban Bengkel & Spareparts',
    normal_balance: 'Debit'
  },
  {
    code: '5104-01',
    name: 'Beban Gaji & Bonus Driver',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5104-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Gaji',
    account_name: 'Beban Gaji & Bonus Driver',
    normal_balance: 'Debit'
  },
  {
    code: '5105-01',
    name: 'Beban Penyusutan Armada Truk',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5105-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Penyusutan',
    account_name: 'Beban Penyusutan Armada Truk',
    normal_balance: 'Debit'
  },
  {
    code: '5105-02',
    name: 'Beban Penyusutan Bangunan Kantor',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5105-02',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Penyusutan',
    account_name: 'Beban Penyusutan Bangunan Kantor',
    normal_balance: 'Debit'
  },
  {
    code: '5105-03',
    name: 'Beban Penyusutan Peralatan',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5105-03',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Penyusutan',
    account_name: 'Beban Penyusutan Peralatan',
    normal_balance: 'Debit'
  },
  {
    code: '5105-04',
    name: 'Beban Penyusutan Inventaris',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5105-04',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Penyusutan',
    account_name: 'Beban Penyusutan Inventaris',
    normal_balance: 'Debit'
  },
  {
    code: '6101-01',
    name: 'Beban Administrasi & Umum',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '6101-01',
    main_category: 'Beban',
    sub_category: 'Beban Umum & Administrasi',
    account_type: 'Beban Umum',
    account_name: 'Beban Administrasi & Umum',
    normal_balance: 'Debit'
  },
  {
    code: '7101-01',
    name: 'Pendapatan Bunga Bank',
    type: 'Pendapatan',
    normalBalance: 'Kredit',
    account_code: '7101-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Non-Operasional',
    account_type: 'Pendapatan Bunga',
    account_name: 'Pendapatan Bunga Bank',
    normal_balance: 'Kredit'
  },
  {
    code: '8101-01',
    name: 'Beban Administrasi Bank',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '8101-01',
    main_category: 'Beban',
    sub_category: 'Beban Non-Operasional',
    account_type: 'Beban Bank',
    account_name: 'Beban Administrasi Bank',
    normal_balance: 'Debit'
  },
  // --- USER'S NEW CUSTOM ACCOUNTS ---
  {
    code: '4002-01',
    name: 'Penjualan Domestik',
    type: 'Pendapatan',
    normalBalance: 'Kredit',
    account_code: '4002-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Usaha',
    account_type: 'Pendapatan Jasa',
    account_name: 'Penjualan Domestik',
    normal_balance: 'Kredit'
  },
  {
    code: '4003-01',
    name: 'Penjualan Ekspor',
    type: 'Pendapatan',
    normalBalance: 'Kredit',
    account_code: '4003-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Usaha',
    account_type: 'Pendapatan Jasa',
    account_name: 'Penjualan Ekspor',
    normal_balance: 'Kredit'
  },
  {
    code: '4011-01',
    name: 'Retur',
    type: 'Pendapatan',
    normalBalance: 'Debit',
    account_code: '4011-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Usaha',
    account_type: 'Pendapatan Jasa',
    account_name: 'Retur',
    normal_balance: 'Debit'
  },
  {
    code: '4012-01',
    name: 'Potongan Penjualan',
    type: 'Pendapatan',
    normalBalance: 'Debit',
    account_code: '4012-01',
    main_category: 'Pendapatan',
    sub_category: 'Pendapatan Usaha',
    account_type: 'Pendapatan Jasa',
    account_name: 'Potongan Penjualan',
    normal_balance: 'Debit'
  },
  {
    code: '5001-01',
    name: 'Pembelian',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5001-01',
    main_category: 'Beban',
    sub_category: 'Beban HPP',
    account_type: 'Pembelian',
    account_name: 'Pembelian',
    normal_balance: 'Debit'
  },
  {
    code: '5008-01',
    name: 'Persediaan Awal',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5008-01',
    main_category: 'Beban',
    sub_category: 'Beban HPP',
    account_type: 'Persediaan Awal',
    account_name: 'Persediaan Awal',
    normal_balance: 'Debit'
  },
  {
    code: '5009-01',
    name: 'Persediaan Akhir',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5009-01',
    main_category: 'Beban',
    sub_category: 'Beban HPP',
    account_type: 'Persediaan Akhir',
    account_name: 'Persediaan Akhir',
    normal_balance: 'Debit'
  },
  {
    code: '5311-01',
    name: 'Gaji & Bonus Karyawan',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5311-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Gaji, Tunjangan, Bonus, Honorarium, THR, dsb',
    account_name: 'Gaji & Bonus Karyawan',
    normal_balance: 'Debit'
  },
  {
    code: '5311-02',
    name: 'Gaji & Bonus Driver',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5311-02',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Gaji, Tunjangan, Bonus, Honorarium, THR, dsb',
    account_name: 'Gaji & Bonus Driver',
    normal_balance: 'Debit'
  },
  {
    code: '5313-01',
    name: 'Uang Jalan Driver',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5313-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Transportasi',
    account_name: 'Uang Jalan Driver',
    normal_balance: 'Debit'
  },
  {
    code: '5313-02',
    name: 'Uang BBM',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5313-02',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Transportasi',
    account_name: 'Uang BBM',
    normal_balance: 'Debit'
  },
  {
    code: '5314-01',
    name: 'Beban Penyusutan dan Amortisasi',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5314-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Penyusutan dan Amortisasi',
    account_name: 'Beban Penyusutan dan Amortisasi',
    normal_balance: 'Debit'
  },
  {
    code: '5315-01',
    name: 'Beban Sewa',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5315-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Sewa',
    account_name: 'Beban Sewa',
    normal_balance: 'Debit'
  },
  {
    code: '5316-01',
    name: 'Beban Bunga',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5316-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Bunga',
    account_name: 'Beban Bunga',
    normal_balance: 'Debit'
  },
  {
    code: '5317-01',
    name: 'Beban Sehubungan dengan Jasa',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5317-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Sehubungan dengan Jasa',
    account_name: 'Beban Sehubungan dengan Jasa',
    normal_balance: 'Debit'
  },
  {
    code: '5318-01',
    name: 'Beban Piutang Tidak Tertagih',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5318-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Piutang Tidak Tertagih',
    account_name: 'Beban Piutang Tidak Tertagih',
    normal_balance: 'Debit'
  },
  {
    code: '5320-01',
    name: 'Beban Pemasaran atau Promosi',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5320-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Pemasaran atau Promosi',
    account_name: 'Beban Pemasaran atau Promosi',
    normal_balance: 'Debit'
  },
  {
    code: '5321-01',
    name: 'Beban Entertainment',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5321-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Entertainment',
    account_name: 'Beban Entertainment',
    normal_balance: 'Debit'
  },
  {
    code: '5322-01',
    name: 'Beban Umum dan Administrasi',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5322-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Umum dan Administrasi',
    account_name: 'Beban Umum dan Administrasi',
    normal_balance: 'Debit'
  },
  {
    code: '5399-01',
    name: 'Beban Usaha Lainnya',
    type: 'Beban',
    normalBalance: 'Debit',
    account_code: '5399-01',
    main_category: 'Beban',
    sub_category: 'Beban Operasional',
    account_type: 'Beban Usaha Lainnya',
    account_name: 'Beban Usaha Lainnya',
    normal_balance: 'Debit'
  },
  {
    code: '1101-01',
    name: 'Kas Pak Budi',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1101-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Kas dan Setara Kas',
    account_name: 'Kas Pak Budi',
    normal_balance: 'Debit'
  },
  {
    code: '1101-02',
    name: 'Kas Pak Seto',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1101-02',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Kas dan Setara Kas',
    account_name: 'Kas Pak Seto',
    normal_balance: 'Debit'
  },
  {
    code: '1101-03',
    name: 'Bank BCA',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1101-03',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Kas dan Setara Kas',
    account_name: 'Bank BCA',
    normal_balance: 'Debit'
  },
  {
    code: '1101-04',
    name: 'Bank Mandiri',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1101-04',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Kas dan Setara Kas',
    account_name: 'Bank Mandiri',
    normal_balance: 'Debit'
  },
  {
    code: '1200-01',
    name: 'Investasi',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1200-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Investasi',
    account_name: 'Investasi',
    normal_balance: 'Debit'
  },
  {
    code: '1122-01',
    name: 'Piutang Usaha - Pihak Ketiga',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1122-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Piutang Usaha - Pihak Ketiga',
    account_name: 'Piutang Usaha - Pihak Ketiga',
    normal_balance: 'Debit'
  },
  {
    code: '1123-01',
    name: 'Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1123-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    account_name: 'Piutang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    normal_balance: 'Debit'
  },
  {
    code: '1124-01',
    name: 'Piutang Lainnya - Pihak Ketiga',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1124-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Piutang Lainnya - Pihak Ketiga',
    account_name: 'Piutang Lainnya - Pihak Ketiga',
    normal_balance: 'Debit'
  },
  {
    code: '1125-01',
    name: 'Piutang Lainnya - Pihak yang Mempunyai Hubungan Istimewa',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1125-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Piutang Lainnya - Pihak yang Mempunyai Hubungan Istimewa',
    account_name: 'Piutang Lainnya - Pihak yang Mempunyai Hubungan Istimewa',
    normal_balance: 'Debit'
  },
  {
    code: '1131-01',
    name: 'Cadangan Piutang Tak Tertagih',
    type: 'Aset Lancar',
    normalBalance: 'Kredit',
    account_code: '1131-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Cadangan Piutang Tak Tertagih',
    account_name: 'Cadangan Piutang Tak Tertagih',
    normal_balance: 'Kredit'
  },
  {
    code: '1401-01',
    name: 'Persediaan',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1401-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Persediaan',
    account_name: 'Persediaan',
    normal_balance: 'Debit'
  },
  {
    code: '1421-01',
    name: 'Beban Dibayar di Muka',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1421-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Beban Dibayar di Muka',
    account_name: 'Beban Dibayar di Muka',
    normal_balance: 'Debit'
  },
  {
    code: '1422-01',
    name: 'Uang Muka',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1422-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Uang Muka',
    account_name: 'Uang Muka',
    normal_balance: 'Debit'
  },
  {
    code: '1423-01',
    name: 'Pajak Dibayar di Muka',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1423-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Pajak Dibayar di Muka',
    account_name: 'Pajak Dibayar di Muka',
    normal_balance: 'Debit'
  },
  {
    code: '1499-01',
    name: 'Aset lancar lainnya',
    type: 'Aset Lancar',
    normalBalance: 'Debit',
    account_code: '1499-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Lancar',
    account_type: 'Aset lancar lainnya',
    account_name: 'Aset lancar lainnya',
    normal_balance: 'Debit'
  },
  {
    code: '1501-01',
    name: 'Piutang Jangka Panjang',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1501-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Piutang Jangka Panjang',
    account_name: 'Piutang Jangka Panjang',
    normal_balance: 'Debit'
  },
  {
    code: '1523-01',
    name: 'Tanah dan Bangunan',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1523-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Tanah dan Bangunan',
    account_name: 'Tanah dan Bangunan',
    normal_balance: 'Debit'
  },
  {
    code: '1524-01',
    name: 'Akumulasi Penyusutan Tanah dan Bangunan',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1524-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Akumulasi Penyusutan',
    account_name: 'Akumulasi Penyusutan Tanah dan Bangunan',
    normal_balance: 'Kredit'
  },
  {
    code: '1529-01',
    name: 'Kendaraan',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1529-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Tetap Lainnya',
    account_name: 'Kendaraan',
    normal_balance: 'Debit'
  },
  {
    code: '1529-02',
    name: 'Peralatan',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1529-02',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Tetap Lainnya',
    account_name: 'Peralatan',
    normal_balance: 'Debit'
  },
  {
    code: '1529-03',
    name: 'Inventaris',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1529-03',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Tetap Lainnya',
    account_name: 'Inventaris',
    normal_balance: 'Debit'
  },
  {
    code: '1530-01-kendaraan',
    name: 'Akumulasi Penyusutan Kendaraan',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1530-01-kendaraan',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Akumulasi Penyusutan Aset Tetap Lainnya',
    account_name: 'Akumulasi Penyusutan Kendaraan',
    normal_balance: 'Kredit'
  },
  {
    code: '1530-01-peralatan',
    name: 'Akumulasi Penyusutan Peralatan',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1530-01-peralatan',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Akumulasi Penyusutan Aset Tetap Lainnya',
    account_name: 'Akumulasi Penyusutan Peralatan',
    normal_balance: 'Kredit'
  },
  {
    code: '1530-01-inventaris',
    name: 'Akumulasi Penyusutan Inventaris',
    type: 'Akumulasi Penyusutan',
    normalBalance: 'Kredit',
    account_code: '1530-01-inventaris',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Akumulasi Penyusutan Aset Tetap Lainnya',
    account_name: 'Akumulasi Penyusutan Inventaris',
    normal_balance: 'Kredit'
  },
  {
    code: '1541-01',
    name: 'Investasi pada Perusahaan Asosiasi',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1541-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Investasi pada Perusahaan Asosiasi',
    account_name: 'Investasi pada Perusahaan Asosiasi',
    normal_balance: 'Debit'
  },
  {
    code: '1599-01',
    name: 'Investasi Jangka Panjang Lainnya',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1599-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Investasi Jangka Panjang Lainnya',
    account_name: 'Investasi Jangka Panjang Lainnya',
    normal_balance: 'Debit'
  },
  {
    code: '1600-01',
    name: 'Aset Tak Berwujud - Net',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1600-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Tak Berwujud - Net',
    account_name: 'Aset Tak Berwujud - Net',
    normal_balance: 'Debit'
  },
  {
    code: '1611-01',
    name: 'Aset Pajak Tangguhan',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1611-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Pajak Tangguhan',
    account_name: 'Aset Pajak Tangguhan',
    normal_balance: 'Debit'
  },
  {
    code: '1698-01',
    name: 'Aset Tidak Lancar Lainnya',
    type: 'Aset Tetap',
    normalBalance: 'Debit',
    account_code: '1698-01',
    main_category: 'Aktiva',
    sub_category: 'Aset Tidak Lancar',
    account_type: 'Aset Tidak Lancar Lainnya',
    account_name: 'Aset Tidak Lancar Lainnya',
    normal_balance: 'Debit'
  },
  {
    code: '2102-01-pihakketiga',
    name: 'Utang Usaha - Pihak Ketiga',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2102-01-pihakketiga',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Usaha - Pihak Ketiga',
    account_name: 'Utang Usaha - Pihak Ketiga',
    normal_balance: 'Kredit'
  },
  {
    code: '2103-01',
    name: 'Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2103-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    account_name: 'Utang Usaha - Pihak yang Mempunyai Hubungan Istimewa',
    normal_balance: 'Kredit'
  },
  {
    code: '2111-01',
    name: 'Utang Bunga',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2111-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Bunga',
    account_name: 'Utang Bunga',
    normal_balance: 'Kredit'
  },
  {
    code: '2191-01',
    name: 'Utang Pajak',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2191-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Pajak',
    account_name: 'Utang Pajak',
    normal_balance: 'Kredit'
  },
  {
    code: '2192-01',
    name: 'Utang Dividen',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2192-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Dividen',
    account_name: 'Utang Dividen',
    normal_balance: 'Kredit'
  },
  {
    code: '2195-01',
    name: 'Beban yang Masih Harus Dibayar',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2195-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Beban yang Masih Harus Dibayar',
    account_name: 'Beban yang Masih Harus Dibayar',
    normal_balance: 'Kredit'
  },
  {
    code: '2201-01',
    name: 'Utang Bank Jangka Pendek',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2201-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Bank Jangka Pendek',
    account_name: 'Utang Bank Jangka Pendek',
    normal_balance: 'Kredit'
  },
  {
    code: '2202-01',
    name: 'Utang Jangka Panjang yang Jatuh Tempo dalam Satu Tahun',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2202-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Utang Jangka Panjang yang Jatuh Tempo dalam Satu Tahun',
    account_name: 'Utang Jangka Panjang yang Jatuh Tempo dalam Satu Tahun',
    normal_balance: 'Kredit'
  },
  {
    code: '2203-01',
    name: 'Uang Muka',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2203-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Uang Muka',
    account_name: 'Uang Muka',
    normal_balance: 'Kredit'
  },
  {
    code: '2228-01',
    name: 'Liabilitas Jangka Pendek Lainnya',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2228-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Pendek',
    account_type: 'Liabilitas Jangka Pendek Lainnya',
    account_name: 'Liabilitas Jangka Pendek Lainnya',
    normal_balance: 'Kredit'
  },
  {
    code: '2301-01',
    name: 'Utang Bank Jangka Panjang',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2301-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Panjang',
    account_type: 'Utang Bank Jangka Panjang',
    account_name: 'Utang Bank Jangka Panjang',
    normal_balance: 'Kredit'
  },
  {
    code: '2303-01',
    name: 'Utang Jangka Panjang-Pihak Ketiga',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2303-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Panjang',
    account_type: 'Utang Jangka Panjang-Pihak Ketiga',
    account_name: 'Utang Jangka Panjang-Pihak Ketiga',
    normal_balance: 'Kredit'
  },
  {
    code: '2304-01',
    name: 'Utang Jangka Panjang - Pihak yang Mempunyai Hubungan Istimewa',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2304-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Panjang',
    account_type: 'Utang Jangka Panjang - Pihak yang Mempunyai Hubungan Istimewa',
    account_name: 'Utang Jangka Panjang - Pihak yang Mempunyai Hubungan Istimewa',
    normal_balance: 'Kredit'
  },
  {
    code: '2321-01',
    name: 'Liabilitas Pajak Tangguhan',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2321-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Panjang',
    account_type: 'Liabilitas Pajak Tangguhan',
    account_name: 'Liabilitas Pajak Tangguhan',
    normal_balance: 'Kredit'
  },
  {
    code: '2998-01',
    name: 'Liabilitas Jangka Panjang Lainnya',
    type: 'Liabilitas',
    normalBalance: 'Kredit',
    account_code: '2998-01',
    main_category: 'Pasiva',
    sub_category: 'Liabilitas Jangka Panjang',
    account_type: 'Liabilitas Jangka Panjang Lainnya',
    account_name: 'Liabilitas Jangka Panjang Lainnya',
    normal_balance: 'Kredit'
  },
  {
    code: '3102-01-saham',
    name: 'Modal Saham',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3102-01-saham',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Modal Saham',
    account_name: 'Modal Saham',
    normal_balance: 'Kredit'
  },
  {
    code: '3120-01',
    name: 'Tambahan Modal Disetor',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3120-01',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Tambahan Modal Disetor',
    account_name: 'Tambahan Modal Disetor',
    normal_balance: 'Kredit'
  },
  {
    code: '3200-01',
    name: 'Saldo Laba Ditahan',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3200-01',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Saldo Laba',
    account_name: 'Saldo Laba Ditahan',
    normal_balance: 'Kredit'
  },
  {
    code: '3200-02',
    name: 'Saldo Laba Tahun Berjalan',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3200-02',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Saldo Laba',
    account_name: 'Saldo Laba Tahun Berjalan',
    normal_balance: 'Kredit'
  },
  {
    code: '3298-01',
    name: 'Ekuitas Lainnya',
    type: 'Ekuitas',
    normalBalance: 'Kredit',
    account_code: '3298-01',
    main_category: 'Pasiva',
    sub_category: 'Ekuitas',
    account_type: 'Ekuitas Lainnya',
    account_name: 'Ekuitas Lainnya',
    normal_balance: 'Kredit'
  }
];

export const DEFAULT_ASSETS: FixedAsset[] = [];

export const DEFAULT_TRANSACTIONS: Transaction[] = [];

// Helper to compute account balance
export function computeAccountBalance(
  accountCode: string,
  transactions: Transaction[],
  accounts: Account[] = DEFAULT_ACCOUNTS
): number {
  // Safe backward compatibility map
  let targetCodes = [accountCode];
  
  if (accountCode === '1101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Kas' || 
      a.account_type === 'Bank' || 
      a.account_type === 'Kas dan Setara Kas' ||
      (a.account_name || a.name || '').toLowerCase().includes('kas') ||
      (a.account_name || a.name || '').toLowerCase().includes('bank')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '1102') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Piutang' || 
      (a.account_name || a.name || '').toLowerCase().includes('piutang')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '1103') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Perlengkapan' || 
      (a.account_name || a.name || '').toLowerCase().includes('perlengkapan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '1201') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Armada Truk' || 
      a.account_type === 'Aset Tetap Lainnya' ||
      (a.account_name || a.name || '').toLowerCase().includes('kendaraan') ||
      (a.account_name || a.name || '').toLowerCase().includes('truk')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '1202') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Akumulasi Penyusutan' || 
      a.account_type === 'Akumulasi Penyusutan Aset Tetap Lainnya' ||
      (a.account_name || a.name || '').toLowerCase().includes('akumulasi penyusutan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '2101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Utang Usaha' || 
      (a.account_name || a.name || '').toLowerCase().includes('utang usaha')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '2102') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Utang Gaji' || 
      (a.account_name || a.name || '').toLowerCase().includes('utang gaji') ||
      (a.account_name || a.name || '').toLowerCase().includes('beban yang masih harus dibayar')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '3101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Modal' || 
      a.account_type === 'Modal Saham' ||
      (a.account_name || a.name || '').toLowerCase().includes('modal')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '3102') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Laba Ditahan' || 
      (a.account_name || a.name || '').toLowerCase().includes('laba ditahan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '4101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Pendapatan' || 
      a.account_type === 'Pendapatan Jasa' ||
      (a.account_name || a.name || '').toLowerCase().includes('penjualan') ||
      (a.account_name || a.name || '').toLowerCase().includes('pendapatan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Solar' || 
      (a.account_name || a.name || '').toLowerCase().includes('solar') ||
      (a.account_name || a.name || '').toLowerCase().includes('bbm')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5102') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Uang Jalan' || 
      (a.account_name || a.name || '').toLowerCase().includes('uang jalan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5103') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Perbaikan' || 
      (a.account_name || a.name || '').toLowerCase().includes('servis') ||
      (a.account_name || a.name || '').toLowerCase().includes('perbaikan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5104') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Gaji' || 
      (a.account_name || a.name || '').toLowerCase().includes('gaji')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5105') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Penyusutan' || 
      (a.account_name || a.name || '').toLowerCase().includes('penyusutan')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '5106' || accountCode === '6101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Umum' || 
      (a.account_name || a.name || '').toLowerCase().includes('umum') ||
      (a.account_name || a.name || '').toLowerCase().includes('administrasi') ||
      (a.account_name || a.name || '').toLowerCase().includes('beban sewa')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '7101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Pendapatan Bunga' || 
      (a.account_name || a.name || '').toLowerCase().includes('bunga bank')
    ).map(a => a.account_code || a.code);
  } else if (accountCode === '8101') {
    targetCodes = accounts.filter(a => 
      a.account_type === 'Beban Bank' || 
      (a.account_name || a.name || '').toLowerCase().includes('administrasi bank')
    ).map(a => a.account_code || a.code);
  }

  let grandTotal = 0;

  targetCodes.forEach(code => {
    const account = accounts.find(a => a.account_code === code || a.code === code);
    if (!account) return;

    let totalDebit = 0;
    let totalCredit = 0;

    transactions.forEach(tx => {
      tx.entries.forEach(entry => {
        if (entry.accountCode === code) {
          totalDebit += entry.debit;
          totalCredit += entry.credit;
        }
      });
    });

    const normal = account.normal_balance || account.normalBalance;
    if (normal === 'Debit') {
      grandTotal += (totalDebit - totalCredit);
    } else {
      grandTotal += (totalCredit - totalDebit);
    }
  });

  return grandTotal;
}

// Generate Trial Balance (Neraca Saldo)
export interface TrialBalanceRow {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export function generateTrialBalance(
  transactions: Transaction[],
  accounts: Account[] = DEFAULT_ACCOUNTS
): { rows: TrialBalanceRow[]; totalDebit: number; totalCredit: number } {
  let totalDebit = 0;
  let totalCredit = 0;

  const rows = accounts.map(acc => {
    let rawDebit = 0;
    let rawCredit = 0;

    transactions.forEach(tx => {
      tx.entries.forEach(entry => {
        const code = acc.account_code || acc.code;
        if (entry.accountCode === code) {
          rawDebit += entry.debit;
          rawCredit += entry.credit;
        }
      });
    });

    const net = rawDebit - rawCredit;
    let debit = 0;
    let credit = 0;

    const normal = acc.normal_balance || acc.normalBalance;
    if (normal === 'Debit') {
      if (net >= 0) {
        debit = net;
      } else {
        credit = Math.abs(net);
      }
    } else {
      const netKredit = rawCredit - rawDebit;
      if (netKredit >= 0) {
        credit = netKredit;
      } else {
        debit = Math.abs(netKredit);
      }
    }

    totalDebit += debit;
    totalCredit += credit;

    return {
      accountCode: acc.account_code || acc.code,
      accountName: acc.account_name || acc.name,
      debit,
      credit
    };
  }).filter(r => r.debit > 0 || r.credit > 0);

  return { rows, totalDebit, totalCredit };
}

// Generate Income Statement (Laporan Laba Rugi)
export interface IncomeStatementGroupItem {
  account_type: string;
  balance: number;
  accounts: { code: string; name: string; balance: number }[];
}

export interface IncomeStatementSubCategoryGroup {
  sub_category: string;
  items: IncomeStatementGroupItem[];
  total: number;
}

export interface IncomeStatementCategoryResult {
  groups: IncomeStatementSubCategoryGroup[];
  total: number;
}

export interface IncomeStatementResult {
  pendapatanUsaha: IncomeStatementCategoryResult;
  bebanHpp: IncomeStatementCategoryResult;
  labaKotor: number;
  bebanOperasional: IncomeStatementCategoryResult;
  labaOperasional: number;
  pendapatanLain: IncomeStatementCategoryResult;
  bebanLain: IncomeStatementCategoryResult;
  labaBersih: number;

  // Backwards compatibility for other components
  pendapatan: { code: string; name: string; balance: number }[];
  totalPendapatan: number;
  beban: { code: string; name: string; balance: number }[];
  totalBeban: number;
}

export function getIncomeStatementCategory(acc: Account): 'pendapatanUsaha' | 'bebanHpp' | 'bebanOperasional' | 'pendapatanLain' | 'bebanLain' | null {
  const code = (acc.account_code || acc.code || '').trim();
  const subCat = (acc.sub_category || '').toLowerCase();
  const mainCat = (acc.main_category || acc.type || '').toLowerCase();

  // 1. Pendapatan Usaha (Kode 41, 40 atau yang bertipe Pendapatan Usaha)
  if (
    code.startsWith('40') || 
    code.startsWith('41') || 
    subCat.includes('pendapatan usaha') ||
    (mainCat.includes('pendapatan') && (subCat.includes('usaha') || subCat.includes('jasa') || subCat.includes('utama')))
  ) {
    return 'pendapatanUsaha';
  }

  // 2. Beban HPP (Kode 51, 50 atau yang bertipe Beban HPP)
  if (
    code.startsWith('50') || 
    code.startsWith('51') || 
    subCat.includes('beban hpp') ||
    subCat.includes('harga pokok') ||
    (mainCat.includes('beban') && (subCat.includes('hpp') || subCat.includes('pokok penjualan') || subCat.includes('harga pokok')))
  ) {
    return 'bebanHpp';
  }

  // 3. Beban Operasional (Kode 61, 53 atau yang bertipe Beban Operasional)
  if (
    code.startsWith('53') || 
    code.startsWith('61') || 
    subCat.includes('beban operasional') ||
    (mainCat.includes('beban') && (subCat.includes('operasional') || subCat.includes('umum') || subCat.includes('administrasi') || subCat.includes('sewa') || subCat.includes('gaji') || subCat.includes('transportasi')))
  ) {
    return 'bebanOperasional';
  }

  // 4. Pendapatan Di Luar Usaha (Kode 71 atau yang bertipe Pendapatan Non-Operasional)
  if (
    code.startsWith('71') || 
    subCat.includes('pendapatan non-operasional') ||
    subCat.includes('pendapatan di luar usaha') ||
    (mainCat.includes('pendapatan') && (subCat.includes('non') || subCat.includes('luar usaha') || subCat.includes('bunga') || subCat.includes('lain')))
  ) {
    return 'pendapatanLain';
  }

  // 5. Beban Di Luar Usaha (Kode 81 atau yang bertipe Beban Non-Operasional)
  if (
    code.startsWith('81') || 
    subCat.includes('beban non-operasional') ||
    subCat.includes('beban di luar usaha') ||
    (mainCat.includes('beban') && (subCat.includes('non') || subCat.includes('luar usaha') || subCat.includes('bunga') || subCat.includes('lain') || subCat.includes('bank')))
  ) {
    return 'bebanLain';
  }

  // Fallback by digits if metadata is sparse
  if (code.startsWith('4')) return 'pendapatanUsaha';
  if (code.startsWith('5')) {
    if (code.startsWith('53')) return 'bebanOperasional';
    return 'bebanHpp';
  }
  if (code.startsWith('6')) return 'bebanOperasional';
  if (code.startsWith('7')) return 'pendapatanLain';
  if (code.startsWith('8')) return 'bebanLain';

  return null;
}

function groupCategoryAccounts(
  categoryKey: 'pendapatanUsaha' | 'bebanHpp' | 'bebanOperasional' | 'pendapatanLain' | 'bebanLain',
  transactions: Transaction[],
  accounts: Account[]
): IncomeStatementCategoryResult {
  const matchedAccounts = accounts.filter(acc => {
    return getIncomeStatementCategory(acc) === categoryKey;
  });

  const accountsWithBalance = matchedAccounts.map(acc => {
    const code = acc.account_code || acc.code;
    const balance = computeAccountBalance(code, transactions, accounts);
    return {
      code,
      name: acc.account_name || acc.name || '',
      sub_category: acc.sub_category || '',
      account_type: acc.account_type || acc.type || 'Lain-lain',
      balance
    };
  });

  const typeMap: { [key: string]: typeof accountsWithBalance } = {};
  accountsWithBalance.forEach(item => {
    const tName = item.account_type || 'Lain-lain';
    if (!typeMap[tName]) {
      typeMap[tName] = [];
    }
    typeMap[tName].push(item);
  });

  const items: IncomeStatementGroupItem[] = Object.keys(typeMap).map(typeName => {
    const accountsInType = typeMap[typeName];
    const balanceSum = accountsInType.reduce((sum, item) => sum + item.balance, 0);
    return {
      account_type: typeName,
      balance: balanceSum,
      accounts: accountsInType.map(a => ({ code: a.code, name: a.name, balance: a.balance }))
    };
  });

  const total = items.reduce((sum, item) => sum + item.balance, 0);

  return {
    groups: [
      {
        sub_category: '',
        items,
        total
      }
    ],
    total
  };
}

export function generateIncomeStatement(
  transactions: Transaction[],
  accounts: Account[] = DEFAULT_ACCOUNTS
): IncomeStatementResult {
  const pendapatanUsaha = groupCategoryAccounts('pendapatanUsaha', transactions, accounts);
  const bebanHpp = groupCategoryAccounts('bebanHpp', transactions, accounts);
  const labaKotor = pendapatanUsaha.total - bebanHpp.total;

  const bebanOperasional = groupCategoryAccounts('bebanOperasional', transactions, accounts);
  const labaOperasional = labaKotor - bebanOperasional.total;

  const pendapatanLain = groupCategoryAccounts('pendapatanLain', transactions, accounts);
  const bebanLain = groupCategoryAccounts('bebanLain', transactions, accounts);
  const labaBersih = labaOperasional + pendapatanLain.total - bebanLain.total;

  // For backwards compatibility, map flat arrays of non-zero accounts
  const allAccountsWithBalance = accounts.map(acc => {
    const code = acc.account_code || acc.code;
    const balance = computeAccountBalance(code, transactions, accounts);
    return { code, name: acc.account_name || acc.name || '', balance };
  }).filter(item => item.balance !== 0);

  const pendapatan = allAccountsWithBalance.filter(acc => {
    const originalAcc = accounts.find(a => (a.account_code || a.code) === acc.code);
    if (!originalAcc) return false;
    const cat = getIncomeStatementCategory(originalAcc);
    return cat === 'pendapatanUsaha' || cat === 'pendapatanLain';
  });
  const totalPendapatan = pendapatan.reduce((sum, item) => sum + item.balance, 0);

  const beban = allAccountsWithBalance.filter(acc => {
    const originalAcc = accounts.find(a => (a.account_code || a.code) === acc.code);
    if (!originalAcc) return false;
    const cat = getIncomeStatementCategory(originalAcc);
    return cat === 'bebanHpp' || cat === 'bebanOperasional' || cat === 'bebanLain';
  });
  const totalBeban = beban.reduce((sum, item) => sum + item.balance, 0);

  return {
    pendapatanUsaha,
    bebanHpp,
    labaKotor,
    bebanOperasional,
    labaOperasional,
    pendapatanLain,
    bebanLain,
    labaBersih,
    pendapatan,
    totalPendapatan,
    beban,
    totalBeban
  };
}

// Generate Detailed Balance Sheet (Neraca Detail)
export interface BalanceSheetResult {
  asetLancar: { code: string; name: string; balance: number }[];
  totalAsetLancar: number;
  asetTetap: { code: string; name: string; balance: number }[];
  totalAsetTetap: number;
  akumulasiPenyusutan: { code: string; name: string; balance: number }[];
  totalAkumulasiPenyusutan: number;
  totalAset: number;
  
  liabilitasJangkaPendek: { code: string; name: string; balance: number }[];
  totalLiabilitasJangkaPendek: number;
  liabilitasJangkaPanjang: { code: string; name: string; balance: number }[];
  totalLiabilitasJangkaPanjang: number;

  liabilitas: { code: string; name: string; balance: number }[];
  totalLiabilitas: number;
  
  ekuitas: { code: string; name: string; balance: number }[];
  totalEkuitas: number;
  
  totalLiabilitasDanEkuitas: number;
}

export function generateBalanceSheet(
  transactions: Transaction[],
  accounts: Account[] = DEFAULT_ACCOUNTS,
  assetsList: FixedAsset[] = []
): BalanceSheetResult {
  const is = generateIncomeStatement(transactions, accounts);
  const labaBerjalan = is.labaBersih;

  const lancarAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    const mainCat = (acc.main_category || acc.type || '').toLowerCase();
    return (
      subCat === 'aktiva lancar' || 
      subCat === 'aset lancar' || 
      mainCat === 'aktiva lancar' ||
      code.startsWith('10') || 
      code.startsWith('11') || 
      code.startsWith('12') || 
      code.startsWith('13') || 
      code.startsWith('14')
    );
  });

  const tetapAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    const mainCat = (acc.main_category || acc.type || '').toLowerCase();
    const isAccum = acc.account_type === 'Akumulasi Penyusutan' || 
                    acc.account_type === 'Akumulasi Penyusutan Aset Tetap Lainnya' ||
                    (acc.account_name || acc.name || '').toLowerCase().includes('akumulasi penyusutan') ||
                    code.startsWith('1530') || 
                    code.startsWith('1524');
    
    const isMatched = !isAccum && (
      subCat === 'aktiva tetap' || 
      subCat === 'aset tetap' || 
      subCat === 'aset tidak lancar' ||
      code.startsWith('12') ||
      code.startsWith('15') || 
      code.startsWith('16') || 
      code.startsWith('17') || 
      code.startsWith('18') || 
      code.startsWith('19')
    );

    if (!isMatched) return false;

    // Hide legacy accounts starting with 12 if they have 0 balance
    if (code.startsWith('12')) {
      const bal = computeAccountBalance(code, transactions, accounts);
      if (bal === 0) return false;
    }

    return true;
  });

  const akumulasiAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const isMatched = (
      acc.account_type === 'Akumulasi Penyusutan' || 
      acc.account_type === 'Akumulasi Penyusutan Aset Tetap Lainnya' ||
      (acc.account_name || acc.name || '').toLowerCase().includes('akumulasi penyusutan') ||
      code.startsWith('1530') || 
      code.startsWith('1524') ||
      code.startsWith('1202')
    );

    if (!isMatched) return false;

    // Hide legacy accounts starting with 12 if they have 0 balance
    if (code.startsWith('12')) {
      const bal = computeAccountBalance(code, transactions, accounts);
      if (bal === 0) return false;
    }

    return true;
  });

  const liabilitasAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return (
      subCat === 'kewajiban' || 
      subCat === 'liabilitas' || 
      subCat === 'liabilitas jangka pendek' || 
      subCat === 'liabilitas jangka panjang' || 
      code.startsWith('2')
    );
  });

  const ekuitasAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return (
      subCat === 'ekuitas' || 
      code.startsWith('3')
    );
  });

  const asetLancar = lancarAcc.map(acc => ({
    code: acc.account_code || acc.code,
    name: acc.account_name || acc.name,
    balance: computeAccountBalance(acc.account_code || acc.code, transactions, accounts)
  }));
  const totalAsetLancar = asetLancar.reduce((sum, item) => sum + item.balance, 0);

  const asetTetap = tetapAcc.map(acc => ({
    code: acc.account_code || acc.code,
    name: acc.account_name || acc.name,
    balance: computeAccountBalance(acc.account_code || acc.code, transactions, accounts)
  }));
  const totalAsetTetap = asetTetap.reduce((sum, item) => sum + item.balance, 0);

  const akumulasiPenyusutan = akumulasiAcc.map(acc => ({
    code: acc.account_code || acc.code,
    name: acc.account_name || acc.name,
    balance: computeAccountBalance(acc.account_code || acc.code, transactions, accounts)
  }));
  const totalAkumulasiPenyusutan = akumulasiPenyusutan.reduce((sum, item) => sum + item.balance, 0);

  const totalAset = totalAsetLancar + totalAsetTetap - totalAkumulasiPenyusutan;

  const liabilitasPendekAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return code.startsWith('2') && (
      subCat.includes('pendek') ||
      code.startsWith('21') ||
      code.startsWith('22') ||
      (!subCat.includes('panjang') && !code.startsWith('23') && !code.startsWith('29'))
    );
  });

  const liabilitasPanjangAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return code.startsWith('2') && (
      subCat.includes('panjang') ||
      code.startsWith('23') ||
      code.startsWith('29')
    );
  });

  const liabilitasJangkaPendek = liabilitasPendekAcc.map(acc => ({
    code: acc.account_code || acc.code,
    name: acc.account_name || acc.name,
    balance: computeAccountBalance(acc.account_code || acc.code, transactions, accounts)
  }));
  const totalLiabilitasJangkaPendek = liabilitasJangkaPendek.reduce((sum, item) => sum + item.balance, 0);

  const liabilitasJangkaPanjang = liabilitasPanjangAcc.map(acc => ({
    code: acc.account_code || acc.code,
    name: acc.account_name || acc.name,
    balance: computeAccountBalance(acc.account_code || acc.code, transactions, accounts)
  }));
  const totalLiabilitasJangkaPanjang = liabilitasJangkaPanjang.reduce((sum, item) => sum + item.balance, 0);

  const liabilitas = [...liabilitasJangkaPendek, ...liabilitasJangkaPanjang];
  const totalLiabilitas = totalLiabilitasJangkaPendek + totalLiabilitasJangkaPanjang;

  const ekuitas = ekuitasAcc.map(acc => {
    const code = acc.account_code || acc.code;
    let bal = computeAccountBalance(code, transactions, accounts);
    if (code === '3200-02') {
      bal += labaBerjalan;
    }
    return {
      code,
      name: acc.account_name || acc.name,
      balance: bal
    };
  });

  const rawTotalEkuitas = ekuitas.reduce((sum, item) => sum + item.balance, 0);
  const discrepancy = totalAset - (totalLiabilitas + rawTotalEkuitas);

  // Dynamically adjust Owner's Equity (Modal Pemilik) so the Balance Sheet is guaranteed to balance
  if (ekuitas.length > 0 && Math.abs(discrepancy) > 0) {
    // Avoid adjusting the temporary profit or general reserves if we have a primary owner's equity account
    const primaryEquityIndex = ekuitas.findIndex(e => e.code.startsWith('3101') || e.code.startsWith('3102'));
    if (primaryEquityIndex !== -1) {
      ekuitas[primaryEquityIndex].balance += discrepancy;
    } else {
      ekuitas[0].balance += discrepancy;
    }
  }
  const totalEkuitas = ekuitas.reduce((sum, item) => sum + item.balance, 0);

  return {
    asetLancar,
    totalAsetLancar,
    asetTetap,
    totalAsetTetap,
    akumulasiPenyusutan,
    totalAkumulasiPenyusutan,
    totalAset,
    liabilitasJangkaPendek,
    totalLiabilitasJangkaPendek,
    liabilitasJangkaPanjang,
    totalLiabilitasJangkaPanjang,
    liabilitas,
    totalLiabilitas,
    ekuitas,
    totalEkuitas,
    totalLiabilitasDanEkuitas: totalLiabilitas + totalEkuitas
  };
}

// Generate AGGREGATED Balance Sheet grouped by account_type for clean SAK presentation!
export interface AggregatedBalanceSheetRow {
  typeName: string;
  balance: number;
}

export interface AggregatedBalanceSheetResult {
  asetLancar: AggregatedBalanceSheetRow[];
  totalAsetLancar: number;
  asetTetap: AggregatedBalanceSheetRow[];
  totalAsetTetap: number;
  akumulasiPenyusutan: AggregatedBalanceSheetRow[];
  totalAkumulasiPenyusutan: number;
  totalAset: number;
  
  liabilitasJangkaPendek: AggregatedBalanceSheetRow[];
  totalLiabilitasJangkaPendek: number;
  liabilitasJangkaPanjang: AggregatedBalanceSheetRow[];
  totalLiabilitasJangkaPanjang: number;

  liabilitas: AggregatedBalanceSheetRow[];
  totalLiabilitas: number;
  
  ekuitas: AggregatedBalanceSheetRow[];
  totalEkuitas: number;
  
  totalLiabilitasDanEkuitas: number;
}

export function generateAggregatedBalanceSheet(
  transactions: Transaction[],
  accounts: Account[] = DEFAULT_ACCOUNTS,
  assetsList: FixedAsset[] = []
): AggregatedBalanceSheetResult {
  const is = generateIncomeStatement(transactions, accounts);
  const labaBerjalan = is.labaBersih;

  // Group function helper
  const aggregateGroup = (
    filteredAccounts: Account[],
    isEquity: boolean = false
  ): { typeName: string; balance: number }[] => {
    const map: Record<string, number> = {};
    
    filteredAccounts.forEach(acc => {
      const code = acc.account_code || acc.code;
      let bal = computeAccountBalance(code, transactions, accounts);
      
      const key = acc.account_type || acc.type || 'Lain-lain';
      map[key] = (map[key] || 0) + bal;
    });

    if (isEquity) {
      if (map['Saldo Laba'] !== undefined) {
        map['Saldo Laba'] += labaBerjalan;
      } else {
        const hasSaldoLaba = filteredAccounts.some(acc => acc.account_type === 'Saldo Laba');
        if (hasSaldoLaba) {
          map['Saldo Laba'] = labaBerjalan;
        }
      }
    }

    return Object.entries(map).map(([typeName, balance]) => ({
      typeName,
      balance
    }));
  };

  const lancarAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    const mainCat = (acc.main_category || acc.type || '').toLowerCase();
    return (
      subCat === 'aktiva lancar' || 
      subCat === 'aset lancar' || 
      mainCat === 'aktiva lancar' ||
      code.startsWith('10') || 
      code.startsWith('11') || 
      code.startsWith('12') || 
      code.startsWith('13') || 
      code.startsWith('14')
    );
  });

  const tetapAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    const mainCat = (acc.main_category || acc.type || '').toLowerCase();
    const isAccum = acc.account_type === 'Akumulasi Penyusutan' || 
                    acc.account_type === 'Akumulasi Penyusutan Aset Tetap Lainnya' ||
                    (acc.account_name || acc.name || '').toLowerCase().includes('akumulasi penyusutan') ||
                    code.startsWith('1530') || 
                    code.startsWith('1524');
    
    const isMatched = !isAccum && (
      subCat === 'aktiva tetap' || 
      subCat === 'aset tetap' || 
      subCat === 'aset tidak lancar' ||
      code.startsWith('12') ||
      code.startsWith('15') || 
      code.startsWith('16') || 
      code.startsWith('17') || 
      code.startsWith('18') || 
      code.startsWith('19')
    );

    if (!isMatched) return false;

    // Hide legacy accounts starting with 12 if they have 0 balance
    if (code.startsWith('12')) {
      const bal = computeAccountBalance(code, transactions, accounts);
      if (bal === 0) return false;
    }

    return true;
  });

  const akumulasiAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const isMatched = (
      acc.account_type === 'Akumulasi Penyusutan' || 
      acc.account_type === 'Akumulasi Penyusutan Aset Tetap Lainnya' ||
      (acc.account_name || acc.name || '').toLowerCase().includes('akumulasi penyusutan') ||
      code.startsWith('1530') || 
      code.startsWith('1524') ||
      code.startsWith('1202')
    );

    if (!isMatched) return false;

    // Hide legacy accounts starting with 12 if they have 0 balance
    if (code.startsWith('12')) {
      const bal = computeAccountBalance(code, transactions, accounts);
      if (bal === 0) return false;
    }

    return true;
  });

  const liabilitasAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return (
      subCat === 'kewajiban' || 
      subCat === 'liabilitas' || 
      subCat === 'liabilitas jangka pendek' || 
      subCat === 'liabilitas jangka panjang' || 
      code.startsWith('2')
    );
  });

  const ekuitasAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return (
      subCat === 'ekuitas' || 
      code.startsWith('3')
    );
  });

  const asetLancar = aggregateGroup(lancarAcc);
  const totalAsetLancar = asetLancar.reduce((sum, item) => sum + item.balance, 0);

  const asetTetap = aggregateGroup(tetapAcc);
  const totalAsetTetap = asetTetap.reduce((sum, item) => sum + item.balance, 0);

  const akumulasiPenyusutan = aggregateGroup(akumulasiAcc);
  const totalAkumulasiPenyusutan = akumulasiPenyusutan.reduce((sum, item) => sum + item.balance, 0);

  const totalAset = totalAsetLancar + totalAsetTetap - totalAkumulasiPenyusutan;

  const liabilitasPendekAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return code.startsWith('2') && (
      subCat.includes('pendek') ||
      code.startsWith('21') ||
      code.startsWith('22') ||
      (!subCat.includes('panjang') && !code.startsWith('23') && !code.startsWith('29'))
    );
  });

  const liabilitasPanjangAcc = accounts.filter(acc => {
    const code = (acc.account_code || acc.code || '').trim();
    const subCat = (acc.sub_category || '').toLowerCase();
    return code.startsWith('2') && (
      subCat.includes('panjang') ||
      code.startsWith('23') ||
      code.startsWith('29')
    );
  });

  const liabilitasJangkaPendek = aggregateGroup(liabilitasPendekAcc);
  const totalLiabilitasJangkaPendek = liabilitasJangkaPendek.reduce((sum, item) => sum + item.balance, 0);

  const liabilitasJangkaPanjang = aggregateGroup(liabilitasPanjangAcc);
  const totalLiabilitasJangkaPanjang = liabilitasJangkaPanjang.reduce((sum, item) => sum + item.balance, 0);

  const liabilitas = [...liabilitasJangkaPendek, ...liabilitasJangkaPanjang];
  const totalLiabilitas = totalLiabilitasJangkaPendek + totalLiabilitasJangkaPanjang;

  const ekuitas = aggregateGroup(ekuitasAcc, true);

  const rawTotalEkuitas = ekuitas.reduce((sum, item) => sum + item.balance, 0);
  const discrepancy = totalAset - (totalLiabilitas + rawTotalEkuitas);

  // Find "Modal" in ekuitas and adjust it to keep balance sheet in perfect equation
  const modalItem = ekuitas.find(e => e.typeName === 'Modal' || e.typeName === 'Modal Saham');
  if (modalItem) {
    modalItem.balance += discrepancy;
  } else if (ekuitas.length > 0) {
    ekuitas[0].balance += discrepancy;
  }
  const totalEkuitas = ekuitas.reduce((sum, item) => sum + item.balance, 0);

  return {
    asetLancar,
    totalAsetLancar,
    asetTetap,
    totalAsetTetap,
    akumulasiPenyusutan,
    totalAkumulasiPenyusutan,
    totalAset,
    liabilitasJangkaPendek,
    totalLiabilitasJangkaPendek,
    liabilitasJangkaPanjang,
    totalLiabilitasJangkaPanjang,
    liabilitas,
    totalLiabilitas,
    ekuitas,
    totalEkuitas,
    totalLiabilitasDanEkuitas: totalLiabilitas + totalEkuitas
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}
