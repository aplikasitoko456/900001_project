import React, { useState, useMemo } from 'react';
import { FixedAsset, Transaction } from '../types';
import { formatRupiah } from '../data/accountingData';
import { Truck, Calendar, Sparkles, Plus, Check, FileText, Settings, AlertCircle, Building, Laptop, Briefcase, Edit, Trash2, ChevronDown, Search, Monitor, Printer } from 'lucide-react';
import { determineAssetCategory } from '../lib/supabase';

export const ASSET_IDENTIFIER_CODES = [
  { code: '0401', ind: 'Sepeda', eng: 'Bicycle', group: 'Harta Bergerak' },
  { code: '0402', ind: 'Motor', eng: 'Motorcycle', group: 'Harta Bergerak' },
  { code: '0403', ind: 'Mobil Penumpang', eng: 'Passenger Car', group: 'Harta Bergerak' },
  { code: '0404', ind: 'Bus', eng: 'Bus', group: 'Harta Bergerak' },
  { code: '0405', ind: 'Kendaraan Angkutan', eng: 'Road Freight Vehicle', group: 'Harta Bergerak' },
  { code: '0406', ind: 'Kendaraan Khusus', eng: 'Special Purposes Vehicle', group: 'Harta Bergerak' },
  { code: '0407', ind: 'Kereta', eng: 'Train', group: 'Harta Bergerak' },
  { code: '0408', ind: 'Pesawat Terbang', eng: 'Airplane', group: 'Harta Bergerak' },
  { code: '0409', ind: 'Kapal Laut', eng: 'Ship', group: 'Harta Bergerak' },
  { code: '0410', ind: 'Mesin', eng: 'Machine', group: 'Harta Bergerak' },
  { code: '0411', ind: 'Gerobak atau Troli', eng: 'Cart', group: 'Harta Bergerak' },
  { code: '0412', ind: 'Kapal Pesiar', eng: 'Cruise Ship', group: 'Harta Bergerak' },
  { code: '0413', ind: 'Peralatan', eng: 'Equipments', group: 'Harta Bergerak' },
  { code: '0499', ind: 'Aset Bergerak Lainnya', eng: 'Other Movable Assets', group: 'Harta Bergerak' },
  { code: '0502', ind: 'Bangunan untuk tempat tinggal', eng: 'Building for residential', group: 'Harta Tidak Bergerak' },
  { code: '0503', ind: 'Bangunan untuk usaha (toko, pabrik, kantor, gudang, dan sejenisnya)', eng: 'Building for business', group: 'Harta Tidak Bergerak' },
  { code: '0504', ind: 'Bangunan yang disewakan', eng: 'Building for lease', group: 'Harta Tidak Bergerak' },
  { code: '0505', ind: 'Apartemen', eng: 'Apartment', group: 'Harta Tidak Bergerak' },
  { code: '0599', ind: 'Aset tidak Bergerak Lainnya', eng: 'Other Non-Movable Assets', group: 'Harta Tidak Bergerak' },
  { code: '0601', ind: 'Paten', eng: 'Patent', group: 'Harta Tak Berwujud' },
  { code: '0602', ind: 'Royalti', eng: 'Royalty', group: 'Harta Tak Berwujud' },
  { code: '0603', ind: 'Merek dagang', eng: 'Brand', group: 'Harta Tak Berwujud' },
  { code: '0604', ind: 'Merek Hak Bangunan', eng: 'Building Rights Title', group: 'Harta Tak Berwujud' },
  { code: '0605', ind: 'Merek Hak Budidaya', eng: 'Cultivation Rights Title', group: 'Harta Tak Berwujud' },
  { code: '0606', ind: 'Hak Penggunaan', eng: 'The Rights of Use', group: 'Harta Tak Berwujud' },
  { code: '0607', ind: 'Goodwill', eng: 'Goodwill', group: 'Harta Tak Berwujud' },
  { code: '0608', ind: 'Hak Pengusahaan Hutan', eng: 'Forest Concession Rights', group: 'Harta Tak Berwujud' },
  { code: '0609', ind: 'Hak di Lapangan Minyak dan Gas', eng: 'The Rights in The Field of Oil and Gas Mining', group: 'Harta Tak Berwujud' },
  { code: '0610', ind: 'Hak Eksploitasi Sumber Daya Alam dan Hasil Alam Lainnya', eng: 'Exploitation Rights of Natural Resources and Other Natural Products', group: 'Harta Tak Berwujud' },
  { code: '0699', ind: 'Harta Tidak Berwujud Lainnya', eng: 'Other Intangible Asset', group: 'Harta Tak Berwujud' },
  { code: '0707', ind: 'Peralatan Olahraga Khusus', eng: 'Special Sport Equipment', group: 'Harta Lain-lain' },
  { code: '0708', ind: 'Peralatan Elektronik', eng: 'Electronic Devices', group: 'Harta Lain-lain' },
  { code: '0709', ind: 'Household/Furniture', eng: 'Household/Furniture', group: 'Harta Lain-lain' },
  { code: '0710', ind: 'Peralatan Lainnya', eng: 'Office equipment', group: 'Harta Lain-lain' },
  { code: '0711', ind: 'Jet Ski', eng: 'Jet Ski', group: 'Harta Lain-lain' },
  { code: '0799', ind: 'Aset Lainnya', eng: 'Other Assets', group: 'Harta Lain-lain' }
];

const formatRibuan = (num: number): string => {
  if (!num) return '';
  return num.toLocaleString('id-ID');
};

const parseRibuan = (str: string): number => {
  const clean = str.replace(/\D/g, '');
  return Number(clean) || 0;
};

interface AssetManagerProps {
  assets: FixedAsset[];
  transactions: Transaction[];
  onAddAsset: (newAsset: FixedAsset) => void;
  onDeleteAsset?: (id: string) => void;
  onAddDepreciationJournal: (date: string, entries: any[], description: string) => void;
}

interface DepreciationResult {
  bookValueStart: number;
  deprThisYear: number;
}

function calculateFiscalDepreciation(
  price: number,
  acqMonth: number,
  acqYear: number,
  usefulLife: number,
  method: string,
  reportYear: number
): DepreciationResult {
  if (reportYear < acqYear) {
    return { bookValueStart: price, deprThisYear: 0 };
  }

  let currentBookValue = price;
  let accumDeprBefore = 0;
  let deprThisYear = 0;

  if (method === 'Saldo Menurun') {
    const rate = 2 / usefulLife;
    const firstYearMonths = 12 - acqMonth + 1;
    const totalYears = firstYearMonths < 12 ? usefulLife + 1 : usefulLife;

    for (let y = acqYear; y <= reportYear; y++) {
      let deprY = 0;
      const yearIndex = y - acqYear + 1;

      if (yearIndex > totalYears) {
        deprY = 0;
      } else if (yearIndex === totalYears) {
        deprY = currentBookValue;
      } else if (y === acqYear) {
        deprY = price * rate * (firstYearMonths / 12);
      } else {
        deprY = currentBookValue * rate;
      }

      deprY = Math.min(deprY, currentBookValue);
      deprY = Math.round(deprY);

      if (y === reportYear) {
        deprThisYear = deprY;
      } else {
        accumDeprBefore += deprY;
        currentBookValue -= deprY;
      }
    }
  } else {
    // Straight Line
    const monthlySL = price / (usefulLife * 12);

    for (let y = acqYear; y <= reportYear; y++) {
      let deprY = 0;
      if (y === acqYear) {
        const months = 12 - acqMonth + 1;
        deprY = monthlySL * months;
      } else {
        const monthsBeforeThisYear = (y - acqYear - 1) * 12 + (12 - acqMonth + 1);
        const remainingMonthsOfUsefulLife = (usefulLife * 12) - monthsBeforeThisYear;
        if (remainingMonthsOfUsefulLife <= 0) {
          deprY = 0;
        } else if (remainingMonthsOfUsefulLife < 12) {
          deprY = monthlySL * remainingMonthsOfUsefulLife;
        } else {
          deprY = monthlySL * 12;
        }
      }

      deprY = Math.min(deprY, currentBookValue);
      deprY = Math.round(deprY);

      if (y === reportYear) {
        deprThisYear = deprY;
      } else {
        accumDeprBefore += deprY;
        currentBookValue -= deprY;
      }
    }
  }

  return {
    bookValueStart: price - accumDeprBefore,
    deprThisYear
  };
}

export default function AssetManager({ assets, transactions, onAddAsset, onDeleteAsset, onAddDepreciationJournal }: AssetManagerProps) {
  // Add Asset Form (Coretax) states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addCode, setAddCode] = useState('');
  const [addCategory, setAddCategory] = useState('Tanah dan Bangunan');
  const [addGroup, setAddGroup] = useState('Grup 1');
  const [addNotes, setAddNotes] = useState('');
  const [addMonth, setAddMonth] = useState(1);
  const [addYear, setAddYear] = useState(2026);
  const [addCommMethod, setAddCommMethod] = useState('Garis Lurus');
  const [addFiscMethod, setAddFiscMethod] = useState('Garis Lurus');
  const [addPrice, setAddPrice] = useState(0);

  // Pagination State for Asset Recap Table
  const [currentPage, setCurrentPage] = useState(1);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState<number | 'all'>(10);
  
  // Edit Asset Form state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editId, setEditId] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editGroup, setEditGroup] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editMonth, setEditMonth] = useState(1);
  const [editYear, setEditYear] = useState(2026);
  const [editPrice, setEditPrice] = useState(0);
  const [editCommMethod, setEditCommMethod] = useState('Garis Lurus');
  const [editFiscMethod, setEditFiscMethod] = useState('Garis Lurus');
  const [editCategory, setEditCategory] = useState('Tanah dan Bangunan');

  // Delete confirmation modal state
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState<string>('');

  // Info Modal state
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [infoSearch, setInfoSearch] = useState('');

  // Submit state handling
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Selection for detailed schedule - default to 'rekap'
  const [selectedAssetId, setSelectedAssetId] = useState<string>('rekap');
  const [deprMonth, setDeprMonth] = useState('2026-01-31');

  // Report Year state for Asset Recap - default to current year
  const [reportYear, setReportYear] = useState<number>(new Date().getFullYear());

  const minYear = useMemo(() => {
    if (assets.length === 0) return new Date().getFullYear();
    const years = assets.map(a => a.yearofacquisition).filter(Boolean) as number[];
    if (years.length === 0) return new Date().getFullYear();
    return Math.min(...years);
  }, [assets]);

  const reportYearOptions = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i <= 20; i++) {
      list.push(minYear + i);
    }
    return list;
  }, [minYear]);

  const selectedAsset = useMemo(() => {
    if (selectedAssetId === 'rekap') return null;
    return assets.find(a => a.id === selectedAssetId) || assets[0] || null;
  }, [assets, selectedAssetId]);

  const filteredAssets = useMemo(() => {
    const query = sidebarSearch.toLowerCase().trim();
    if (!query) return assets;
    return assets.filter(asset => 
      (asset.notes || asset.name || '').toLowerCase().includes(query) ||
      (asset.category || '').toLowerCase().includes(query) ||
      (asset.id || '').toLowerCase().includes(query) ||
      (asset.codeofasset || '').toLowerCase().includes(query)
    );
  }, [assets, sidebarSearch]);

  const rekapData = useMemo(() => {
    return assets.map(asset => {
      const price = asset.acquisitionprice || asset.cost || 0;
      const acqMonth = asset.monthofacquisition || 1;
      const acqYear = asset.yearofacquisition || 2026;
      
      const usefulLife = asset.usefulLife || (
        asset.groupofasset === 'Grup 1' ? 4 :
        asset.groupofasset === 'Grup 2' ? 8 :
        asset.groupofasset === 'Grup 3' ? 16 :
        asset.groupofasset === 'Grup 4' ? 20 :
        asset.groupofasset === 'Bangunan' ? 20 :
        asset.groupofasset === 'Bangunan Semi Permanen' ? 10 : 10
      );

      const method = asset.fiscalmethode || 'Garis Lurus';
      const calc = calculateFiscalDepreciation(price, acqMonth, acqYear, usefulLife, method, reportYear);

      return {
        ...asset,
        price,
        formattedAcquisition: `${String(acqMonth).padStart(2, '0')}/${acqYear}`,
        bookValueStart: calc.bookValueStart,
        deprThisYear: calc.deprThisYear,
        usefulLife
      };
    });
  }, [assets, reportYear]);

  const filteredRekapData = useMemo(() => {
    const query = tableSearch.toLowerCase().trim();
    if (!query) return rekapData;
    return rekapData.filter(row => {
      const notes = (row.notes || row.name || '').toLowerCase();
      const id = (row.id || '').toLowerCase();
      const cat = (row.category || '').toLowerCase();
      const group = (row.groupofasset || '').toLowerCase();
      const code = (row.codeofasset || '').toLowerCase();
      const method = (row.fiscalmethode || '').toLowerCase();
      return notes.includes(query) || 
             id.includes(query) || 
             cat.includes(query) || 
             group.includes(query) || 
             code.includes(query) ||
             method.includes(query);
    });
  }, [rekapData, tableSearch]);

  const paginatedRekapData = useMemo(() => {
    if (rowsPerPage === 'all') {
      return filteredRekapData;
    }
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRekapData.slice(start, start + rowsPerPage);
  }, [filteredRekapData, currentPage, rowsPerPage]);

  const totalPages = useMemo(() => {
    if (rowsPerPage === 'all') return 1;
    return Math.ceil(filteredRekapData.length / rowsPerPage);
  }, [filteredRekapData, rowsPerPage]);

  // Reset current page when report year, assets, search filter or rowsPerPage changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [reportYear, assets.length, tableSearch, rowsPerPage]);

  // Calculate depreciation specs
  const deprSpecs = useMemo(() => {
    if (!selectedAsset) return null;
    const usefulLife = selectedAsset.usefulLife || 10;
    const price = selectedAsset.cost;
    const isDeclining = selectedAsset.commercialmethode === 'Saldo Menurun';
    
    let annualDepreciation = 0;
    if (isDeclining) {
      // First year depreciation for display in double declining balance
      annualDepreciation = price * (2 / usefulLife);
    } else {
      // Straight line
      annualDepreciation = price / usefulLife;
    }
    
    const monthlyDepreciation = annualDepreciation / 12;
    
    return {
      depreciableCost: price,
      annualDepreciation,
      monthlyDepreciation
    };
  }, [selectedAsset]);

  // Calculate dynamic annual projection list
  const deprSchedule = useMemo(() => {
    if (!selectedAsset) return [];
    
    const usefulLife = selectedAsset.usefulLife || 10;
    const cost = selectedAsset.cost;
    const isDeclining = selectedAsset.commercialmethode === 'Saldo Menurun';
    const month = selectedAsset.monthofacquisition || 1;
    const firstYearMonths = 12 - month + 1;
    
    let schedule: { year: number; annualCost: number; accumDepr: number; bookValue: number; }[] = [];
    let currentBookValue = cost;
    let accumDepr = 0;
    
    if (isDeclining) {
      const rate = 2 / usefulLife; // Double declining rate
      const totalYears = firstYearMonths < 12 ? usefulLife + 1 : usefulLife;
      
      for (let i = 1; i <= totalYears; i++) {
        let annualCost = 0;
        if (i === totalYears) {
          // In the last year, depreciate the remaining book value fully
          annualCost = currentBookValue;
        } else if (i === 1) {
          // First year proportional depreciation based on month of acquisition
          annualCost = cost * rate * (firstYearMonths / 12);
        } else {
          // Intermediate years
          annualCost = currentBookValue * rate;
        }
        annualCost = Math.round(annualCost);
        if (annualCost > currentBookValue) {
          annualCost = currentBookValue;
        }
        accumDepr += annualCost;
        currentBookValue -= annualCost;
        
        schedule.push({
          year: i,
          annualCost,
          accumDepr,
          bookValue: Math.max(0, currentBookValue)
        });
      }
    } else {
      // Straight Line
      const monthlyDepreciation = cost / (usefulLife * 12);
      const totalYears = firstYearMonths < 12 ? usefulLife + 1 : usefulLife;
      
      for (let i = 1; i <= totalYears; i++) {
        let currentAnnualCost = 0;
        if (i === totalYears) {
          // Last year, get the remaining exact amount to avoid rounding errors
          currentAnnualCost = cost - accumDepr;
        } else if (i === 1) {
          // Proportional for first year
          currentAnnualCost = Math.round(monthlyDepreciation * firstYearMonths);
        } else {
          // Standard full 12 months for intermediate years
          currentAnnualCost = Math.round(monthlyDepreciation * 12);
        }
        
        accumDepr += currentAnnualCost;
        currentBookValue -= currentAnnualCost;
        schedule.push({
          year: i,
          annualCost: currentAnnualCost,
          accumDepr,
          bookValue: Math.max(0, currentBookValue)
        });
      }
    }
    
    return schedule;
  }, [selectedAsset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addNotes.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const calculatedUsefulLife = addGroup === 'Grup 1' ? 4 
      : addGroup === 'Grup 2' ? 8 
      : addGroup === 'Grup 3' ? 16 
      : addGroup === 'Grup 4' ? 20 
      : addGroup === 'Bangunan' ? 20 
      : addGroup === 'Bangunan Semi Permanen' ? 10 
      : (addCategory.toLowerCase().includes('tanah') || addCategory.toLowerCase().includes('bangunan') ? 20 
         : addCategory.toLowerCase().includes('berwujud') || addCategory.toLowerCase().includes('berrwujud') ? 4 
         : 10);

    const shortRand = Math.floor(100 + Math.random() * 900);
    const prefix = addCode ? addCode.replace(/[^a-zA-Z0-9]/g, '') : 'AST';
    const id = `${prefix}-${shortRand}`;

    const newAsset: FixedAsset = {
      id,
      codeofasset: addCode,
      groupofasset: addGroup,
      notes: addNotes,
      monthofacquisition: Number(addMonth),
      yearofacquisition: Number(addYear),
      acquisitionprice: Number(addPrice),
      commercialmethode: addCommMethod,
      fiscalmethode: addFiscMethod,
      category: addCategory,
      
      // virtuals
      name: addNotes,
      purchaseDate: `${addYear}-${String(addMonth).padStart(2, '0')}-01`,
      cost: Number(addPrice),
      residualValue: 0,
      usefulLife: calculatedUsefulLife
    };

    try {
      await onAddAsset(newAsset);
      setSelectedAssetId(newAsset.id);
      
      // Reset form states
      setAddCode('');
      setAddNotes('');
      setAddCategory('Tanah dan Bangunan');
      setAddGroup('Grup 1');
      setAddMonth(1);
      setAddYear(2026);
      setAddCommMethod('Garis Lurus');
      setAddFiscMethod('Garis Lurus');
      setAddPrice(0);
      
      setIsAddOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan aset ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (asset: FixedAsset) => {
    setEditId(asset.id);
    setEditCode(asset.codeofasset || '');
    setEditGroup(asset.groupofasset || '');
    setEditNotes(asset.notes || asset.name || '');
    setEditMonth(asset.monthofacquisition || 1);
    setEditYear(asset.yearofacquisition || 2026);
    setEditPrice(asset.acquisitionprice || asset.cost || 0);
    setEditCommMethod(asset.commercialmethode || 'Garis Lurus');
    setEditFiscMethod(asset.fiscalmethode || 'Garis Lurus');
    setEditCategory(asset.category || determineAssetCategory(asset));
    setIsEditOpen(true);
    setErrorMsg(null);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const assetCategory = editCategory;
    const calculatedUsefulLife = editGroup === 'Grup 1' ? 4 
      : editGroup === 'Grup 2' ? 8 
      : editGroup === 'Grup 3' ? 16 
      : editGroup === 'Grup 4' ? 20 
      : editGroup === 'Bangunan' ? 20 
      : editGroup === 'Bangunan Semi Permanen' ? 10 
      : (assetCategory.toLowerCase().includes('tanah') || assetCategory.toLowerCase().includes('bangunan') ? 20 
         : assetCategory.toLowerCase().includes('berwujud') || assetCategory.toLowerCase().includes('berrwujud') ? 4 
         : 10);

    const updatedAsset: FixedAsset = {
      id: editId,
      codeofasset: editCode,
      groupofasset: editGroup,
      notes: editNotes,
      monthofacquisition: Number(editMonth),
      yearofacquisition: Number(editYear),
      acquisitionprice: Number(editPrice),
      commercialmethode: editCommMethod,
      fiscalmethode: editFiscMethod,
      category: assetCategory,
      
      // virtuals
      name: editNotes,
      purchaseDate: `${editYear}-${String(editMonth).padStart(2, '0')}-01`,
      cost: Number(editPrice),
      residualValue: 0,
      usefulLife: calculatedUsefulLife
    };

    try {
      await onAddAsset(updatedAsset);
      setSelectedAssetId(updatedAsset.id);
      setIsEditOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan perubahan ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine if a depreciation transaction has been recorded for this asset/month already
  const hasDeprRecorded = useMemo(() => {
    return transactions.some(tx => 
      tx.date === deprMonth && 
      (tx.description.includes(`Penyusutan Aset Tetap`) || tx.description.includes(`Penyusutan Armada`))
    );
  }, [transactions, deprMonth]);

  const handlePostDepreciation = () => {
    if (assets.length === 0) return;

    // Group depreciation amounts by category
    const categoryTotals: Record<string, number> = {
      'Armada': 0,
      'Bangunan & Kantor': 0,
      'Peralatan': 0,
      'Inventaris': 0
    };

    assets.forEach(asset => {
      const usefulLife = asset.usefulLife || 10;
      let monthly = 0;
      if (asset.commercialmethode === 'Saldo Menurun') {
        monthly = (asset.cost * (2 / usefulLife)) / 12;
      } else {
        monthly = (asset.cost / usefulLife) / 12;
      }
      const cat = asset.category || 'Armada';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + monthly;
    });

    // Create journal entries lines
    const entries: { accountCode: string; debit: number; credit: number; }[] = [];

    // Map categories to Accum. Depreciation & Depreciation Expense codes
    const categoryAccounts: Record<string, { expense: string; accum: string; }> = {
      'Armada': { expense: '5105-01', accum: '1202-01' },
      'Bangunan & Kantor': { expense: '5105-02', accum: '1202-02' },
      'Peralatan': { expense: '5105-03', accum: '1202-03' },
      'Inventaris': { expense: '5105-04', accum: '1202-04' }
    };

    let activeCategories: string[] = [];
    Object.entries(categoryTotals).forEach(([cat, amount]) => {
      if (amount > 0) {
        const roundedAmount = Math.round(amount);
        const mapping = categoryAccounts[cat];
        if (mapping) {
          activeCategories.push(cat);
          // Debit: Beban Penyusutan
          entries.push({ accountCode: mapping.expense, debit: roundedAmount, credit: 0 });
          // Credit: Akumulasi Penyusutan
          entries.push({ accountCode: mapping.accum, debit: 0, credit: roundedAmount });
        }
      }
    });

    if (entries.length === 0) return;

    const formattedMonth = new Date(deprMonth).toLocaleString('id-ID', { month: 'long', year: 'numeric' });
    const description = `Penyesuaian Beban Penyusutan Aset Tetap (${activeCategories.join(', ')}) bulan ${formattedMonth}`;
    onAddDepreciationJournal(deprMonth, entries, description);
  };

  const getAssetIcon = (cat?: string) => {
    const normCat = String(cat || '');
    if (normCat === 'Tanah dan Bangunan') {
      return <Building className="w-5 h-5" />;
    }
    if (normCat === 'Harta Tak Berwujud - Net') {
      return <Monitor className="w-5 h-5" />;
    }
    // "Aktiva Tetap Lainnya"
    return <Briefcase className="w-5 h-5" />;
  };

  const getAssetCategoryTheme = (cat?: string) => {
    const normCat = String(cat || '');
    if (normCat === 'Tanah dan Bangunan') {
      return { text: 'text-emerald-700 bg-emerald-50 border-emerald-100', bg: 'bg-emerald-500 text-white' };
    }
    if (normCat === 'Harta Tak Berwujud - Net') {
      return { text: 'text-purple-700 bg-purple-50 border-purple-100', bg: 'bg-purple-500 text-white' };
    }
    // "Aktiva Tetap Lainnya"
    return { text: 'text-sky-700 bg-sky-50 border-sky-100', bg: 'bg-sky-500 text-white' };
  };

  const handlePrintRekap = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Mohon izinkan popup untuk mencetak laporan ini');
      return;
    }

    const dataToPrint = filteredRekapData;
    
    let rowsHtml = '';
    if (dataToPrint.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 20px; font-family: sans-serif; color: #64748b; font-style: italic;">Belum ada data aset untuk dilaporkan.</td>
        </tr>
      `;
    } else {
      rowsHtml = dataToPrint.map(row => `
        <tr>
          <td style="font-weight: bold; color: #0369a1;">${row.codeofasset || '-'}</td>
          <td style="font-family: sans-serif; font-weight: 600;">${row.notes || row.name}</td>
          <td style="font-family: sans-serif;">${row.groupofasset || '-'}</td>
          <td>${row.formattedAcquisition}</td>
          <td class="text-right">${formatRupiah(row.price)}</td>
          <td class="text-right">${formatRupiah(row.bookValueStart)}</td>
          <td style="font-family: sans-serif;">${row.commercialmethode || 'Garis Lurus'}</td>
          <td style="font-family: sans-serif;">${row.fiscalmethode || 'Garis Lurus'}</td>
          <td class="text-right" style="font-weight: bold; color: #15803d;">${formatRupiah(row.deprThisYear)}</td>
        </tr>
      `).join('');
    }

    let footerHtml = '';
    if (dataToPrint.length > 0) {
      const totalPrice = dataToPrint.reduce((sum, r) => sum + r.price, 0);
      const totalBookValueStart = dataToPrint.reduce((sum, r) => sum + r.bookValueStart, 0);
      const totalDeprThisYear = dataToPrint.reduce((sum, r) => sum + r.deprThisYear, 0);
      footerHtml = `
        <tfoot>
          <tr class="total-row">
            <td colspan="4">TOTAL REKAPITULASI</td>
            <td class="text-right">${formatRupiah(totalPrice)}</td>
            <td class="text-right">${formatRupiah(totalBookValueStart)}</td>
            <td colspan="2"></td>
            <td class="text-right" style="color: #15803d;">${formatRupiah(totalDeprThisYear)}</td>
          </tr>
        </tfoot>
      `;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>PT. JAYAPURA TRANSPORT - Rekapitulasi Penyusutan Fiskal ${reportYear}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; margin-bottom: 35px; border-bottom: 2px solid #0f172a; padding-bottom: 15px; }
            .header h1 { margin: 0; font-size: 20px; text-transform: uppercase; color: #0f172a; }
            .header h2 { margin: 5px 0 0; font-size: 14px; font-weight: 600; color: #0284c7; text-transform: uppercase; }
            .header p { margin: 5px 0 0; font-size: 11px; color: #64748b; font-family: monospace; }
            
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 10px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background-color: #f8fafc; font-weight: bold; text-transform: uppercase; font-family: monospace; font-size: 9px; }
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
            <h2>Rekapitulasi Penyusutan Fiskal (Coretax)</h2>
            <p>Tahun Pajak Laporan: ${reportYear} • Rupiah (Rp)</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Kode Harta</th>
                <th>Keterangan Aset</th>
                <th>Kelompok Harta</th>
                <th>Bulan/Tahun Perolehan</th>
                <th class="text-right">Harga Perolehan (Rp)</th>
                <th class="text-right">Nilai Sisa Buku Awal Tahun (Rp)</th>
                <th>Metode Komersial</th>
                <th>Metode Fiskal</th>
                <th class="text-right">Penyusutan Fiskal Tahun Ini (Rp)</th>
              </tr>
            </thead>
            <tbody class="font-mono">
              ${rowsHtml}
            </tbody>
            ${footerHtml}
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
    <div id="assets-section" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Manajemen Aset</h2>
          <p className="text-slate-500 text-sm">Pencatatan armada, gedung kantor, serta sinkronisasi aturan perpajakan fungsional (Coretax) dan otomatisasi jurnal</p>
        </div>
        
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setIsInfoOpen(true)}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold border border-slate-200 transition-colors shadow-xs"
          >
            <FileText className="w-4 h-4 text-sky-600" />
            Informasi Kode Aset
          </button>
          
          <button
            onClick={() => { setIsAddOpen(true); setErrorMsg(null); }}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Registrasi Aset Baru
          </button>
        </div>
      </div>

      {/* Grid: Assets List & Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Assets Directory List (Left Column) */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Daftar Aset</h3>
              <div className="relative flex-1 max-w-[140px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari aset..."
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  className="w-full pl-7 pr-2 py-1 text-[11px] border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500/30 focus:border-sky-500/50 animate-in fade-in duration-200"
                />
              </div>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedAssetId('rekap')}
                className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  selectedAssetId === 'rekap'
                    ? 'border-sky-500 bg-sky-50/50 shadow-xs' 
                    : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  selectedAssetId === 'rekap' ? 'bg-sky-500 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div className="overflow-hidden w-full">
                  <div className="flex items-center justify-between gap-1">
                     <h4 className="text-xs font-bold text-slate-800 line-clamp-1">Rekap Aset</h4>
                     <span className="text-[9px] px-1.5 py-0.5 rounded border font-semibold shrink-0 text-indigo-700 bg-indigo-50 border-indigo-100">
                       Fiskal
                     </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Tabel rekapitulasi penyusutan fiskal seluruh aset
                  </p>
                </div>
              </button>

              {assets.length === 0 ? (
                <p className="text-slate-400 text-xs text-center py-6">Belum ada aset terdaftar.</p>
              ) : filteredAssets.length === 0 ? (
                <p className="text-slate-400 text-xs text-center py-6">Tidak ada aset yang cocok.</p>
              ) : (
                filteredAssets.map((asset) => {
                  const theme = getAssetCategoryTheme(asset.category);
                  const isSelected = selectedAssetId === asset.id;
                  const isSynced = asset.codeofasset && asset.groupofasset;
                  return (
                    <button
                      key={asset.id}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all ${
                        isSelected 
                          ? 'border-sky-500 bg-sky-50/50 shadow-xs' 
                          : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${
                        isSelected ? 'bg-sky-500 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {getAssetIcon(asset.category)}
                      </div>
                      <div className="overflow-hidden w-full">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{asset.notes || asset.name}</h4>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold shrink-0 ${theme.text}`}>
                            {asset.category || 'Armada'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          ID: {asset.id} • Perolehan: {asset.monthofacquisition}/{asset.yearofacquisition}
                        </p>
                        <div className="flex items-center justify-between mt-1 gap-1">
                          <p className="text-xs font-bold font-mono text-slate-900">{formatRupiah(asset.acquisitionprice || asset.cost)}</p>
                          {isSynced ? (
                            <span className="text-[8px] font-mono text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded font-bold uppercase shrink-0">Coretax Synced</span>
                          ) : (
                            <span className="text-[8px] font-mono text-amber-600 bg-amber-50 px-1 py-0.5 rounded font-bold uppercase shrink-0">Pending Sync</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Detailed Depreciation Calculator Panel (Right 2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedAssetId === 'rekap' ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Rekapitulasi Penyusutan Fiskal (Coretax RI)</h3>
                  <p className="text-xs text-slate-500">Tabel rekap penyusutan fiskal tahunan seluruh aset terdaftar</p>
                </div>
                
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-600 font-mono shrink-0">Tahun Laporan:</label>
                    <select
                      value={reportYear}
                      onChange={(e) => setReportYear(Number(e.target.value))}
                      className="bg-white border border-slate-200 rounded-lg text-xs font-bold p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    >
                      {reportYearOptions.map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handlePrintRekap}
                    className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold border border-slate-200 transition-colors shadow-xs cursor-pointer"
                    title="Cetak Rekapitulasi Penyusutan Fiskal"
                  >
                    <Printer className="w-3.5 h-3.5 text-indigo-600" />
                    Cetak
                  </button>
                </div>
              </div>

              {/* Table Search and Rows Per Page Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari di tabel rekapitulasi... (keterangan, kode, metode, dll)"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
                
                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">Baris per halaman:</span>
                    <select
                      value={rowsPerPage === 'all' ? 'all' : rowsPerPage}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRowsPerPage(val === 'all' ? 'all' : Number(val));
                      }}
                      className="bg-white border border-slate-200 rounded-lg text-xs font-bold p-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 cursor-pointer"
                    >
                      <option value={10}>10</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                      <option value="all">Semua</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Aksi</th>
                      <th className="py-3 px-4">Kode Harta</th>
                      <th className="py-3 px-4">Keterangan</th>
                      <th className="py-3 px-4">Bulan/Tahun Perolehan</th>
                      <th className="py-3 px-4 text-right">Harga Perolehan (Rp)</th>
                      <th className="py-3 px-4 text-right">Nilai Sisa Buku Awal Tahun (Rp)</th>
                      <th className="py-3 px-4">Metode Komersial</th>
                      <th className="py-3 px-4">Metode Fiskal</th>
                      <th className="py-3 px-4 text-right">Penyusutan Fiskal Tahun Ini (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {paginatedRekapData.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-400 italic font-sans">
                          {tableSearch.trim() !== '' 
                            ? `Tidak ada data rekap yang cocok dengan kata kunci "${tableSearch}".`
                            : "Belum ada aset tetap terdaftar untuk direkap."
                          }
                        </td>
                      </tr>
                    ) : (
                      paginatedRekapData.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/40">
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                console.log('Custom hapus modal trigger for id:', row.id);
                                setDeleteTargetId(row.id);
                                setDeleteTargetName(row.notes || row.name || '');
                              }}
                              className="text-xs text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 transition-colors hover:bg-rose-50 px-2 py-1 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </td>
                          <td className="py-3 px-4 font-bold text-sky-700">{row.codeofasset || '-'}</td>
                          <td className="py-3 px-4 font-sans text-slate-800 font-semibold">{row.notes || row.name}</td>
                          <td className="py-3 px-4 text-slate-600">{row.formattedAcquisition}</td>
                          <td className="py-3 px-4 text-right text-slate-950 font-medium">
                            {formatRupiah(row.price)}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-600 font-bold">
                            {formatRupiah(row.bookValueStart)}
                          </td>
                          <td className="py-3 px-4 font-sans text-slate-600">
                            <span className="bg-slate-100 text-slate-700 text-[9px] font-bold px-1.5 py-0.5 rounded border">
                              {row.commercialmethode || 'Garis Lurus'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-sans text-slate-600">
                            <span className="bg-sky-50 text-sky-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-sky-100">
                              {row.fiscalmethode || 'Garis Lurus'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-600 font-bold">
                            {formatRupiah(row.deprThisYear)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {filteredRekapData.length > 0 && (
                    <tfoot>
                      <tr className="bg-slate-50/80 border-t-2 border-slate-200 text-xs font-bold">
                        <td colSpan={4} className="py-3.5 px-4 text-slate-700 font-bold">TOTAL REKAPITULASI</td>
                        <td className="py-3.5 px-4 text-right text-slate-900 font-mono">
                          {formatRupiah(filteredRekapData.reduce((sum, r) => sum + r.price, 0))}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-900 font-mono">
                          {formatRupiah(filteredRekapData.reduce((sum, r) => sum + r.bookValueStart, 0))}
                        </td>
                        <td colSpan={2} className="py-3.5 px-4"></td>
                        <td className="py-3.5 px-4 text-right text-emerald-700 font-mono">
                          {formatRupiah(filteredRekapData.reduce((sum, r) => sum + r.deprThisYear, 0))}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Pagination Controls */}
              {rowsPerPage !== 'all' && totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4 bg-white px-1">
                  <div className="text-xs text-slate-500 font-medium">
                    Menampilkan <span className="font-bold text-slate-800">
                      {filteredRekapData.length === 0 ? 0 : (currentPage - 1) * (rowsPerPage as number) + 1}
                    </span>
                    {' '}-{' '}
                    <span className="font-bold text-slate-800">
                      {Math.min(filteredRekapData.length, currentPage * (rowsPerPage as number))}
                    </span>
                    {' '}dari{' '}
                    <span className="font-bold text-slate-800">{filteredRekapData.length}</span> aset
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-sky-600 text-white shadow-xs'
                              : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    >
                      Selanjutnya
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : selectedAsset ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
              
              {/* Asset Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border shrink-0 font-bold ${getAssetCategoryTheme(selectedAsset.category).text}`}>
                      {selectedAsset.category || 'Armada'}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">ID: {selectedAsset.id}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{selectedAsset.notes || selectedAsset.name}</h3>
                  <p className="text-xs text-slate-500">
                    Kalkulator Penyusutan Metode Komersial: <span className="font-bold text-sky-600">{selectedAsset.commercialmethode || 'Garis Lurus'}</span>
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 self-start sm:self-auto">
                  <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-mono font-bold">
                    Umur Ekonomis: {selectedAsset.usefulLife} Tahun
                  </span>
                  <button
                    onClick={() => openEditModal(selectedAsset)}
                    className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    Edit Aset (Coretax)
                  </button>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Harga Perolehan</span>
                  <p className="text-sm font-bold font-mono text-slate-900 mt-1">{formatRupiah(selectedAsset.acquisitionprice || selectedAsset.cost)}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Bulan/Tahun Perolehan</span>
                  <p className="text-sm font-bold font-mono text-slate-900 mt-1">
                    {selectedAsset.monthofacquisition || 1} / {selectedAsset.yearofacquisition || 2026}
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Dasar Penyusutan</span>
                  <p className="text-sm font-bold font-mono text-indigo-600 mt-1">
                    {deprSpecs ? formatRupiah(deprSpecs.depreciableCost) : '-'}
                  </p>
                </div>
                <div className="bg-sky-50 p-3 rounded-lg">
                  <span className="text-[10px] text-sky-600 uppercase font-bold">Penyusutan / Bulan</span>
                  <p className="text-sm font-bold font-mono text-sky-700 mt-1">
                    {deprSpecs ? formatRupiah(deprSpecs.monthlyDepreciation) : '-'}
                  </p>
                </div>
              </div>

              {/* Tax Integration Info (Coretax Compliant) */}
              <div className="border border-amber-100 bg-amber-50/20 rounded-xl p-4.5 space-y-3">
                <h4 className="text-xs font-bold uppercase text-amber-800 tracking-wider font-mono flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  Aturan Perpajakan Fiskal (Coretax RI)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 uppercase font-bold text-[9px] block">Kode Aset Coretax</span>
                    <span className="font-mono font-bold text-slate-800 mt-0.5 block">
                      {selectedAsset.codeofasset ? (
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded font-mono border text-[11px] text-slate-800">
                          {selectedAsset.codeofasset} - {ASSET_IDENTIFIER_CODES.find(x => x.code === selectedAsset.codeofasset)?.ind || 'Custom'}
                        </span>
                      ) : (
                        <span className="text-rose-500 italic font-semibold">Belum ditentukan (Silakan klik Edit)</span>
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase font-bold text-[9px] block">Grup Aset Fiskal</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">
                      {selectedAsset.groupofasset ? (
                        <span className="bg-amber-100/60 text-amber-800 px-2 py-0.5 rounded border border-amber-100">{selectedAsset.groupofasset}</span>
                      ) : (
                        <span className="text-rose-500 italic font-semibold">Belum ditentukan</span>
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase font-bold text-[9px] block">Metode Penyusutan Fiskal</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">
                      {selectedAsset.fiscalmethode ? (
                        <span className="bg-slate-100 px-2 py-0.5 rounded border text-[11px]">{selectedAsset.fiscalmethode}</span>
                      ) : (
                        <span className="text-rose-500 italic font-semibold">Belum ditentukan</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Depreciation Schedule Projection Table */}
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 font-mono">
                  Tabel Proyeksi Penyusutan Tahunan ({selectedAsset.commercialmethode || 'Garis Lurus'})
                </h4>
                <div className="overflow-x-auto border border-slate-100 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                        <th className="py-2.5 px-4 w-16">Tahun Ke</th>
                        <th className="py-2.5 px-4">Beban Penyusutan Tahunan (Rp)</th>
                        <th className="py-2.5 px-4">Akumulasi Penyusutan (Rp)</th>
                        <th className="py-2.5 px-4 text-right">Nilai Buku Sisa (Book Value)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {/* Year 0 */}
                      <tr className="bg-slate-50/30">
                        <td className="py-2.5 px-4 text-slate-400">0</td>
                        <td className="py-2.5 px-4 text-slate-400">-</td>
                        <td className="py-2.5 px-4 text-slate-400">0</td>
                        <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                          {formatRupiah(selectedAsset.acquisitionprice || selectedAsset.cost)}
                        </td>
                      </tr>
                      {/* Generates rows up to usefulLife */}
                      {deprSchedule.map((row) => {
                        return (
                          <tr key={row.year} className="hover:bg-slate-50/40">
                            <td className="py-2.5 px-4 font-bold text-slate-700">{row.year}</td>
                            <td className="py-2.5 px-4 text-slate-600">{formatRupiah(row.annualCost)}</td>
                            <td className="py-2.5 px-4 text-slate-600">{formatRupiah(row.accumDepr)}</td>
                            <td className="py-2.5 px-4 text-right font-bold text-emerald-600">{formatRupiah(row.bookValue)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-slate-200 rounded-xl text-slate-400 text-sm">
              Belum ada aset tetap terdaftar. Silakan klik tombol "Registrasi Aset Baru" untuk memulai atau catat jurnal pembelian berawalan 1523/1529.
            </div>
          )}
        </div>
      </div>

      {/* Registrasi Aset Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Registrasi Aset Baru (Coretax)</h3>
                <p className="text-xs text-slate-500">Masukkan parameter lengkap perpajakan dan nilai perolehan</p>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm px-1">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs">
                  <p className="font-bold">Gagal registrasi aset</p>
                  <p className="font-mono text-[10px] mt-0.5">{errorMsg}</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kode Pengenal Aset (Coretax Code)</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-mono"
                  value={addCode}
                  onChange={(e) => setAddCode(e.target.value)}
                >
                  <option value="">-- Pilih Kode Pengenal --</option>
                  {ASSET_IDENTIFIER_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} - {item.ind} ({item.eng})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Tampilan</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={addCategory}
                  onChange={(e) => setAddCategory(e.target.value)}
                >
                  <option value="Tanah dan Bangunan">Tanah dan bangunan</option>
                  <option value="Aktiva Tetap Lainnya">Aset Tetap Lainnya</option>
                  <option value="Harta Tak Berwujud - Net">Harta Tak Berwujud - Net</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Grup Aset Fiskal (Masa Manfaat Pajak)</label>
                <select
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={addGroup}
                  onChange={(e) => setAddGroup(e.target.value)}
                >
                  <option value="">-- Pilih Grup Fiskal --</option>
                  <option value="Grup 1">Grup 1 (Masa Manfaat 4 Tahun)</option>
                  <option value="Grup 2">Grup 2 (Masa Manfaat 8 Tahun)</option>
                  <option value="Grup 3">Grup 3 (Masa Manfaat 16 Tahun)</option>
                  <option value="Grup 4">Grup 4 (Masa Manfaat 20 Tahun)</option>
                  <option value="Bangunan">Bangunan Permanen (Masa Manfaat 20 Tahun)</option>
                  <option value="Bangunan Semi Permanen">Bangunan Semi Permanen (Masa Manfaat 10 Tahun)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  Grup aset fungsional menentukan persentase dan umur ekonomis resmi dalam pelaporan SPT Tahunan Coretax DJP.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan / Deskripsi Aset</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none"
                  value={addNotes}
                  onChange={(e) => setAddNotes(e.target.value)}
                  placeholder="Contoh: Truk Tangki Isuzu Giga / Gedung Kantor"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Bulan Perolehan</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={addMonth}
                    onChange={(e) => setAddMonth(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i+1} value={i+1}>
                        {new Date(2026, i, 1).toLocaleString('id-ID', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Perolehan</label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2050}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 font-mono focus:outline-none"
                    value={addYear}
                    onChange={(e) => setAddYear(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Metode Komersial</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={addCommMethod}
                    onChange={(e) => setAddCommMethod(e.target.value)}
                  >
                    <option value="Garis Lurus">Garis Lurus</option>
                    <option value="Saldo Menurun">Saldo Menurun</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Metode Fiskal Coretax</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={addFiscMethod}
                    onChange={(e) => setAddFiscMethod(e.target.value)}
                  >
                    <option value="Garis Lurus">Garis Lurus</option>
                    <option value="Saldo Menurun">Saldo Menurun</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Harga Perolehan (Rp)</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={formatRibuan(addPrice)}
                  onChange={(e) => setAddPrice(parseRibuan(e.target.value))}
                  placeholder="0"
                />
                <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                  Ketik nominal rupiah penuh. Contoh: Ketik <span className="font-bold text-slate-700">500.000.000</span> untuk Rp 500.000.000
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center justify-center gap-1 disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Aset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Aset Modal (Coretax Tax Mapping Form) */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Edit Detail Aset (Coretax)</h3>
                <p className="text-xs text-slate-500">Lengkapi parameter perpajakan dan sinkronisasi fiskal</p>
              </div>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm px-1">✕</button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs">
                  <p className="font-bold">Gagal memperbarui aset</p>
                  <p className="font-mono text-[10px] mt-0.5">{errorMsg}</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kode Pengenal Aset (Coretax Code)</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-mono"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                >
                  <option value="">-- Pilih Kode Pengenal --</option>
                  {ASSET_IDENTIFIER_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} - {item.ind} ({item.eng})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Tampilan</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                >
                  <option value="Tanah dan Bangunan">Tanah dan bangunan</option>
                  <option value="Aktiva Tetap Lainnya">Aset Tetap Lainnya</option>
                  <option value="Harta Tak Berwujud - Net">Harta Tak Berwujud - Net</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Grup Aset Fiskal (Masa Manfaat Pajak)</label>
                <select
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={editGroup}
                  onChange={(e) => setEditGroup(e.target.value)}
                >
                  <option value="">-- Pilih Grup Fiskal --</option>
                  <option value="Grup 1">Grup 1 (Masa Manfaat 4 Tahun)</option>
                  <option value="Grup 2">Grup 2 (Masa Manfaat 8 Tahun)</option>
                  <option value="Grup 3">Grup 3 (Masa Manfaat 16 Tahun)</option>
                  <option value="Grup 4">Grup 4 (Masa Manfaat 20 Tahun)</option>
                  <option value="Bangunan">Bangunan Permanen (Masa Manfaat 20 Tahun)</option>
                  <option value="Bangunan Semi Permanen">Bangunan Semi Permanen (Masa Manfaat 10 Tahun)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  Grup aset fungsional menentukan persentase dan umur ekonomis resmi dalam pelaporan SPT Tahunan Coretax DJP.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan / Deskripsi Aset</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Bulan Perolehan</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={editMonth}
                    onChange={(e) => setEditMonth(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i+1} value={i+1}>
                        {new Date(2026, i, 1).toLocaleString('id-ID', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Perolehan</label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2050}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 font-mono focus:outline-none"
                    value={editYear}
                    onChange={(e) => setEditYear(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Metode Komersial</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={editCommMethod}
                    onChange={(e) => setEditCommMethod(e.target.value)}
                  >
                    <option value="Garis Lurus">Garis Lurus</option>
                    <option value="Saldo Menurun">Saldo Menurun</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Metode Fiskal Coretax</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-none"
                    value={editFiscMethod}
                    onChange={(e) => setEditFiscMethod(e.target.value)}
                  >
                    <option value="Garis Lurus">Garis Lurus</option>
                    <option value="Saldo Menurun">Saldo Menurun</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Harga Perolehan (Rp)</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  value={formatRibuan(editPrice)}
                  onChange={(e) => setEditPrice(parseRibuan(e.target.value))}
                  placeholder="0"
                />
                <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                  Ketik nominal rupiah penuh. Contoh: Ketik <span className="font-bold text-slate-700">500.000.000</span> untuk Rp 500.000.000
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center justify-center gap-1 disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Informasi Kode Aset Modal */}
      {isInfoOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-2xl animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-600" />
                  Daftar Kode Pengenal Aset (Coretax)
                </h3>
                <p className="text-xs text-slate-500">Referensi resmi klasifikasi aset tetap berdasarkan pedoman DJP Coretax</p>
              </div>
              <button onClick={() => setIsInfoOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm px-1">✕</button>
            </div>

            <div className="p-4 border-b border-slate-100 bg-white">
              <input
                type="text"
                placeholder="Cari berdasarkan kode atau nama aset..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                value={infoSearch}
                onChange={(e) => setInfoSearch(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 text-[10px] uppercase font-mono bg-slate-50">
                      <th className="py-2 px-3">Kode</th>
                      <th className="py-2 px-3">Nama (ID)</th>
                      <th className="py-2 px-3">Nama (EN)</th>
                      <th className="py-2 px-3">Kelompok Aset</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {ASSET_IDENTIFIER_CODES.filter(item => 
                      item.code.includes(infoSearch) || 
                      item.ind.toLowerCase().includes(infoSearch.toLowerCase()) || 
                      item.eng.toLowerCase().includes(infoSearch.toLowerCase()) ||
                      item.group.toLowerCase().includes(infoSearch.toLowerCase())
                    ).map((item) => (
                      <tr key={item.code} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-700">{item.code}</td>
                        <td className="py-2.5 px-3 text-slate-800 font-medium">{item.ind}</td>
                        <td className="py-2.5 px-3 text-slate-500 italic">{item.eng}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            item.group === 'Harta Bergerak' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            item.group === 'Harta Tidak Bergerak' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            item.group === 'Harta Tak Berwujud' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                            'bg-slate-50 text-slate-700 border border-slate-100'
                          }`}>
                            {item.group}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end rounded-b-xl">
              <button
                type="button"
                onClick={() => setIsInfoOpen(false)}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-lg text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wide">Konfirmasi Hapus Aset</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Apakah Anda yakin ingin menghapus aset tetap <span className="font-bold text-rose-600">"{deleteTargetName}"</span> ini?
            </p>
            <p className="text-[11px] text-slate-400 mt-2 leading-normal">
              Tindakan ini tidak dapat dibatalkan. Seluruh data penyusutan dan rekap jurnal fiskal/komersial untuk aset ini juga akan disesuaikan.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => {
                  setDeleteTargetId(null);
                  setDeleteTargetName('');
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (onDeleteAsset && deleteTargetId) {
                    try {
                      await onDeleteAsset(deleteTargetId);
                    } catch (err) {
                      console.error("Gagal menghapus aset:", err);
                    }
                  }
                  setDeleteTargetId(null);
                  setDeleteTargetName('');
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
