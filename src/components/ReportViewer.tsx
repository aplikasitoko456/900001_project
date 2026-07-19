import React, { useState } from 'react';
import { Transaction, FixedAsset, Account } from '../types';
import { 
  generateIncomeStatement, 
  generateBalanceSheet, 
  generateTrialBalance, 
  generateAggregatedBalanceSheet,
  formatRupiah 
} from '../data/accountingData';
import { FileText, Award, Calendar, Layers, Printer, BarChart2, ToggleLeft, ToggleRight, LayoutGrid, List } from 'lucide-react';

interface ReportViewerProps {
  transactions: Transaction[];
  assets: FixedAsset[];
  accounts?: Account[];
}

const renderCategoryResult = (title: string, data: any, emptyMessage: string) => {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1 font-mono">{title}</h4>
      {data.groups.length === 0 ? (
        <div className="text-center py-3 text-slate-400 text-xs italic pl-4">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-4 pl-2">
          {data.groups.map((g: any, gIdx: number) => (
            <div key={gIdx} className="space-y-1.5">
              {/* Sub-category header */}
              {g.sub_category && (
                <div className="text-xs font-bold text-slate-600 flex justify-between uppercase tracking-wide bg-slate-50/40 px-2 py-1 rounded">
                  <span>{g.sub_category}</span>
                  <span className="font-mono text-slate-700">{formatRupiah(g.total)}</span>
                </div>
              )}
              
              {/* Account types inside this sub-category */}
              <div className={`space-y-1 ${g.sub_category ? 'pl-4' : 'pl-0'}`}>
                {g.items.map((item: any, itemIdx: number) => (
                  <div key={itemIdx} className="flex justify-between text-xs hover:bg-slate-50/50 p-1 rounded transition-colors">
                    <span className="text-slate-700 font-semibold">{item.account_type}</span>
                    <span className="font-mono text-slate-900">{formatRupiah(item.balance)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-between text-xs font-bold border-t border-slate-200/60 pt-2 px-2">
        <span className="text-slate-800 uppercase tracking-wider font-semibold">Total {title.split(' (')[0].split('. ').pop()}</span>
        <span className="font-mono text-slate-950 underline decoration-double">{formatRupiah(data.total)}</span>
      </div>
    </div>
  );
};

export default function ReportViewer({ transactions, assets, accounts }: ReportViewerProps) {
  const [activeReport, setActiveReport] = useState<'laba_rugi' | 'neraca' | 'neraca_saldo'>('laba_rugi');
  const [isAggregated, setIsAggregated] = useState<boolean>(true);

  const [labaRugiYear, setLabaRugiYear] = useState<number>(new Date().getFullYear());
  const [neracaYear, setNeracaYear] = useState<number>(new Date().getFullYear());

  const currentYear = new Date().getFullYear();
  const yearOptions = React.useMemo(() => {
    const years = [];
    for (let y = 2025; y <= currentYear; y++) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  const filteredLabaRugiTransactions = React.useMemo(() => {
    return transactions.filter(tx => {
      const txYear = new Date(tx.date).getFullYear();
      return txYear === labaRugiYear;
    });
  }, [transactions, labaRugiYear]);

  const filteredNeracaTransactions = React.useMemo(() => {
    return transactions.filter(tx => {
      const txYear = new Date(tx.date).getFullYear();
      return txYear <= neracaYear;
    });
  }, [transactions, neracaYear]);

  const filteredNeracaAssets = React.useMemo(() => {
    return assets.filter(asset => {
      const acqYear = asset.yearofacquisition || 2026;
      return acqYear <= neracaYear;
    });
  }, [assets, neracaYear]);

  const is = React.useMemo(() => generateIncomeStatement(filteredLabaRugiTransactions, accounts), [filteredLabaRugiTransactions, accounts]);
  const bs = React.useMemo(() => generateBalanceSheet(filteredNeracaTransactions, accounts, filteredNeracaAssets), [filteredNeracaTransactions, accounts, filteredNeracaAssets]);
  const abs = React.useMemo(() => generateAggregatedBalanceSheet(filteredNeracaTransactions, accounts, filteredNeracaAssets), [filteredNeracaTransactions, accounts, filteredNeracaAssets]);
  const tb = React.useMemo(() => generateTrialBalance(transactions, accounts), [transactions, accounts]);

  const handlePrintLabaRugi = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Mohon izinkan popup untuk mencetak laporan ini');
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>PT. JAYAPURA TRANSPORT - Laporan Laba Rugi ${labaRugiYear}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0f172a; padding-bottom: 15px; }
            .header h1 { margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px; color: #0f172a; }
            .header h2 { margin: 5px 0 0; font-size: 16px; font-weight: 600; color: #0284c7; text-transform: uppercase; letter-spacing: 2px; }
            .header p { margin: 8px 0 0; font-size: 13px; color: #64748b; font-family: monospace; }
            
            .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #475569; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-top: 25px; margin-bottom: 10px; font-family: monospace; }
            .subcat-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; background-color: #f8fafc; padding: 6px 10px; border-radius: 4px; margin-top: 10px; text-transform: uppercase; }
            .item-row { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 10px 5px 25px; border-bottom: 1px solid #f1f5f9; }
            .total-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; border-top: 1px solid #cbd5e1; padding: 8px 10px; margin-top: 8px; border-bottom: 1px solid #cbd5e1; }
            
            .summary-card { margin-top: 35px; padding: 18px; border-radius: 10px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
            .summary-card.profit { border-color: #bbf7d0; background-color: #f0fdf4; color: #14532d; }
            .summary-card.loss { border-color: #fecdd3; background-color: #fff1f2; color: #881337; }
            .summary-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; font-weight: 800; color: #475569; font-family: monospace; }
            .summary-subtitle { font-size: 11px; color: #64748b; margin-top: 2px; }
            .summary-value { font-size: 20px; font-weight: 800; font-family: monospace; border-bottom: 3px double; }
            
            .text-right { text-align: right; }
            .font-mono { font-family: monospace; }
            
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PT. JAYAPURA TRANSPORT</h1>
            <h2>Laporan Laba Rugi</h2>
            <p>Periode: 1 Januari ${labaRugiYear} s.d. 31 Desember ${labaRugiYear} • Rupiah (Rp)</p>
          </div>
          
          <!-- 1. Pendapatan Usaha -->
          <div>
            <div class="section-title">1. Pendapatan Usaha (Kode 41)</div>
            ${is.pendapatanUsaha.groups.length === 0 ? `
              <div style="font-size: 12px; padding: 10px 25px; color: #94a3b8; font-style: italic;">Belum ada pendapatan usaha yang dicatat.</div>
            ` : is.pendapatanUsaha.groups.map(g => `
              <div>
                ${g.sub_category ? `
                  <div class="subcat-row">
                    <span>${g.sub_category}</span>
                    <span class="font-mono">${formatRupiah(g.total)}</span>
                  </div>
                ` : ''}
                <div style="${g.sub_category ? 'padding-left: 0px;' : ''}">
                  ${g.items.map(item => `
                    <div class="item-row">
                      <span>${item.account_type}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="total-row">
              <span>TOTAL PENDAPATAN USAHA</span>
              <span class="font-mono">${formatRupiah(is.pendapatanUsaha.total)}</span>
            </div>
          </div>

          <!-- 2. Beban HPP -->
          <div>
            <div class="section-title">2. Beban Harga Pokok Penjualan (HPP - Kode 51)</div>
            ${is.bebanHpp.groups.length === 0 ? `
              <div style="font-size: 12px; padding: 10px 25px; color: #94a3b8; font-style: italic;">Belum ada beban HPP yang dicatat.</div>
            ` : is.bebanHpp.groups.map(g => `
              <div>
                ${g.sub_category ? `
                  <div class="subcat-row">
                    <span>${g.sub_category}</span>
                    <span class="font-mono">${formatRupiah(g.total)}</span>
                  </div>
                ` : ''}
                <div style="${g.sub_category ? 'padding-left: 0px;' : ''}">
                  ${g.items.map(item => `
                    <div class="item-row">
                      <span>${item.account_type}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="total-row">
              <span>TOTAL BEBAN HPP</span>
              <span class="font-mono">${formatRupiah(is.bebanHpp.total)}</span>
            </div>
          </div>

          <!-- Laba Kotor -->
          <div class="total-row" style="background-color: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; margin-top: 20px; font-size: 14px; padding: 10px;">
            <span>= LABA KOTOR (Gross Profit)</span>
            <span class="font-mono">${formatRupiah(is.labaKotor)}</span>
          </div>

          <!-- 3. Beban Operasional -->
          <div>
            <div class="section-title">3. Beban Operasional (Kode 61)</div>
            ${is.bebanOperasional.groups.length === 0 ? `
              <div style="font-size: 12px; padding: 10px 25px; color: #94a3b8; font-style: italic;">Belum ada beban operasional yang dicatat.</div>
            ` : is.bebanOperasional.groups.map(g => `
              <div>
                ${g.sub_category ? `
                  <div class="subcat-row">
                    <span>${g.sub_category}</span>
                    <span class="font-mono">${formatRupiah(g.total)}</span>
                  </div>
                ` : ''}
                <div style="${g.sub_category ? 'padding-left: 0px;' : ''}">
                  ${g.items.map(item => `
                    <div class="item-row">
                      <span>${item.account_type}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="total-row">
              <span>TOTAL BEBAN OPERASIONAL</span>
              <span class="font-mono">${formatRupiah(is.bebanOperasional.total)}</span>
            </div>
          </div>

          <!-- Laba Operasional -->
          <div class="total-row" style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; margin-top: 15px; font-size: 13px; padding: 8px 10px;">
            <span>= LABA OPERASIONAL (Operating Profit)</span>
            <span class="font-mono">${formatRupiah(is.labaOperasional)}</span>
          </div>

          <!-- 4. Pendapatan Di Luar Usaha -->
          <div>
            <div class="section-title">4. Pendapatan Di Luar Usaha (Kode 71)</div>
            ${is.pendapatanLain.groups.length === 0 ? `
              <div style="font-size: 12px; padding: 10px 25px; color: #94a3b8; font-style: italic;">Belum ada pendapatan di luar usaha yang dicatat.</div>
            ` : is.pendapatanLain.groups.map(g => `
              <div>
                ${g.sub_category ? `
                  <div class="subcat-row">
                    <span>${g.sub_category}</span>
                    <span class="font-mono">${formatRupiah(g.total)}</span>
                  </div>
                ` : ''}
                <div style="${g.sub_category ? 'padding-left: 0px;' : ''}">
                  ${g.items.map(item => `
                    <div class="item-row">
                      <span>${item.account_type}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="total-row">
              <span>TOTAL PENDAPATAN DI LUAR USAHA</span>
              <span class="font-mono">${formatRupiah(is.pendapatanLain.total)}</span>
            </div>
          </div>

          <!-- 5. Beban Di Luar Usaha -->
          <div>
            <div class="section-title">5. Beban Di Luar Usaha (Kode 81)</div>
            ${is.bebanLain.groups.length === 0 ? `
              <div style="font-size: 12px; padding: 10px 25px; color: #94a3b8; font-style: italic;">Belum ada beban di luar usaha yang dicatat.</div>
            ` : is.bebanLain.groups.map(g => `
              <div>
                ${g.sub_category ? `
                  <div class="subcat-row">
                    <span>${g.sub_category}</span>
                    <span class="font-mono">${formatRupiah(g.total)}</span>
                  </div>
                ` : ''}
                <div style="${g.sub_category ? 'padding-left: 0px;' : ''}">
                  ${g.items.map(item => `
                    <div class="item-row">
                      <span>${item.account_type}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="total-row">
              <span>TOTAL BEBAN DI LUAR USAHA</span>
              <span class="font-mono">${formatRupiah(is.bebanLain.total)}</span>
            </div>
          </div>

          <!-- Laba/Rugi Bersih -->
          <div class="summary-card ${is.labaBersih >= 0 ? 'profit' : 'loss'}">
            <div>
              <div class="summary-title">Laba (Rugi) Bersih Periode Berjalan</div>
              <div class="summary-subtitle">Sesuai dengan standardisasi multi-step SAK Indonesia</div>
            </div>
            <div class="summary-value">${formatRupiah(is.labaBersih)}</div>
          </div>

          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintNeraca = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Mohon izinkan popup untuk mencetak laporan ini');
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>PT. JAYAPURA TRANSPORT - Laporan Posisi Keuangan (Neraca) ${neracaYear}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0f172a; padding-bottom: 15px; }
            .header h1 { margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px; color: #0f172a; }
            .header h2 { margin: 5px 0 0; font-size: 16px; font-weight: 600; color: #0284c7; text-transform: uppercase; letter-spacing: 2px; }
            .header p { margin: 8px 0 0; font-size: 13px; color: #64748b; font-family: monospace; }
            
            .grid-container { display: flex; gap: 40px; }
            .column { flex: 1; }
            .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #475569; border-bottom: 1.5px solid #475569; padding-bottom: 6px; margin-top: 25px; margin-bottom: 15px; font-family: monospace; }
            .sub-section-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-top: 15px; margin-bottom: 8px; font-family: monospace; padding-left: 5px; }
            
            .item-row { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 10px; border-bottom: 1px solid #f1f5f9; }
            .item-row.minus { color: #dc2626; font-weight: 500; }
            .total-sub { display: flex; justify-content: space-between; font-weight: bold; font-size: 12px; border-top: 1px solid #cbd5e1; padding: 6px 10px; margin-top: 5px; }
            .total-box { display: flex; justify-content: space-between; align-items: center; font-weight: 800; font-size: 14px; background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-top: 25px; font-family: monospace; }
            .total-box.aset { border-color: #3b82f6; background-color: #eff6ff; color: #1e3a8a; }
            .total-box.pasiva { border-color: #10b981; background-color: #ecfdf5; color: #064e3b; }
            .total-box span.val { border-bottom: 3px double; }
            
            .equation-check { margin-top: 30px; padding: 12px; border-radius: 8px; text-align: center; font-family: monospace; font-size: 12px; font-weight: bold; }
            .equation-check.balanced { background-color: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }
            .equation-check.unbalanced { background-color: #ffe4e6; color: #9f1239; border: 1px solid #fecdd3; }
            
            .text-right { text-align: right; }
            .font-mono { font-family: monospace; }
            
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PT. JAYAPURA TRANSPORT</h1>
            <h2>Laporan Posisi Keuangan (Neraca)</h2>
            <p>Periode Per 31 Desember ${neracaYear} • Rupiah (Rp)</p>
            <p style="font-size: 11px; margin-top: 5px;">Penyajian: ${isAggregated ? 'Teragregasi SAK Indonesia' : 'Buku Pembantu Detail'}</p>
          </div>
          
          <div class="grid-container">
            <!-- Kolom Kiri: Aset -->
            <div class="column">
              <div class="section-title">ASET</div>
              
              <!-- Aset Lancar -->
              <div>
                <div class="sub-section-title">Aset Lancar</div>
                ${isAggregated ? `
                  ${abs.asetLancar.map(item => `
                    <div class="item-row">
                      <span>${item.typeName}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                ` : `
                  ${bs.asetLancar.map(item => `
                    <div class="item-row">
                      <span>${item.code} - ${item.name}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                `}
                <div class="total-sub">
                  <span>Total Aset Lancar</span>
                  <span class="font-mono">${formatRupiah(isAggregated ? abs.totalAsetLancar : bs.totalAsetLancar)}</span>
                </div>
              </div>
              
              <!-- Aset Tidak Lancar -->
              <div style="margin-top: 20px;">
                <div class="sub-section-title">Aset Tidak Lancar</div>
                ${isAggregated ? `
                  ${abs.asetTetap.map(item => `
                    <div class="item-row">
                      <span>${item.typeName}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${abs.akumulasiPenyusutan.map(item => `
                    <div class="item-row minus">
                      <span>Minus: ${item.typeName}</span>
                      <span class="font-mono">(${formatRupiah(item.balance)})</span>
                    </div>
                  `).join('')}
                ` : `
                  ${bs.asetTetap.map(item => `
                    <div class="item-row">
                      <span>${item.code} - ${item.name}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${bs.akumulasiPenyusutan.map(item => `
                    <div class="item-row minus">
                      <span>Minus: ${item.code} - ${item.name}</span>
                      <span class="font-mono">(${formatRupiah(item.balance)})</span>
                    </div>
                  `).join('')}
                `}
                <div class="total-sub">
                  <span>Total Aset Tidak Lancar Neto</span>
                  <span class="font-mono">
                    ${formatRupiah(
                      isAggregated 
                        ? abs.totalAsetTetap - abs.totalAkumulasiPenyusutan 
                        : bs.totalAsetTetap - bs.totalAkumulasiPenyusutan
                    )}
                  </span>
                </div>
              </div>
              
              <!-- TOTAL ASET -->
              <div class="total-box aset">
                <span>TOTAL ASET</span>
                <span class="val font-mono">${formatRupiah(isAggregated ? abs.totalAset : bs.totalAset)}</span>
              </div>
            </div>
            
            <!-- Kolom Kanan: Liabilitas dan Ekuitas -->
            <div class="column">
              <div class="section-title">LIABILITAS & EKUITAS</div>
              
              <!-- Liabilitas Jangka Pendek -->
              <div>
                <div class="sub-section-title">Liabilitas Jangka Pendek</div>
                ${isAggregated ? `
                  ${abs.liabilitasJangkaPendek.map(item => `
                    <div class="item-row">
                      <span>${item.typeName}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${abs.liabilitasJangkaPendek.length === 0 ? '<div style="font-size: 11px; padding: 5px 10px; color: #94a3b8; font-style: italic;">Tidak ada liabilitas jangka pendek.</div>' : ''}
                ` : `
                  ${bs.liabilitasJangkaPendek.map(item => `
                    <div class="item-row">
                      <span>${item.code} - ${item.name}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${bs.liabilitasJangkaPendek.length === 0 ? '<div style="font-size: 11px; padding: 5px 10px; color: #94a3b8; font-style: italic;">Tidak ada liabilitas jangka pendek.</div>' : ''}
                `}
                <div class="total-sub">
                  <span>Total Liabilitas Jangka Pendek</span>
                  <span class="font-mono">${formatRupiah(isAggregated ? abs.totalLiabilitasJangkaPendek : bs.totalLiabilitasJangkaPendek)}</span>
                </div>
              </div>
              
              <!-- Liabilitas Jangka Panjang -->
              <div style="margin-top: 20px;">
                <div class="sub-section-title">Liabilitas Jangka Panjang</div>
                ${isAggregated ? `
                  ${abs.liabilitasJangkaPanjang.map(item => `
                    <div class="item-row">
                      <span>${item.typeName}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${abs.liabilitasJangkaPanjang.length === 0 ? '<div style="font-size: 11px; padding: 5px 10px; color: #94a3b8; font-style: italic;">Tidak ada liabilitas jangka panjang.</div>' : ''}
                ` : `
                  ${bs.liabilitasJangkaPanjang.map(item => `
                    <div class="item-row">
                      <span>${item.code} - ${item.name}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                  ${bs.liabilitasJangkaPanjang.length === 0 ? '<div style="font-size: 11px; padding: 5px 10px; color: #94a3b8; font-style: italic;">Tidak ada liabilitas jangka panjang.</div>' : ''}
                `}
                <div class="total-sub">
                  <span>Total Liabilitas Jangka Panjang</span>
                  <span class="font-mono">${formatRupiah(isAggregated ? abs.totalLiabilitasJangkaPanjang : bs.totalLiabilitasJangkaPanjang)}</span>
                </div>
              </div>
              
              <!-- Total Liabilitas -->
              <div class="total-sub" style="border-top: 1.5px dashed #cbd5e1; font-weight: 800; margin-top: 10px; padding: 8px 10px; background-color: #f8fafc; border-radius: 4px;">
                <span>TOTAL LIABILITAS</span>
                <span class="font-mono">${formatRupiah(isAggregated ? abs.totalLiabilitas : bs.totalLiabilitas)}</span>
              </div>
              
              <!-- Ekuitas -->
              <div style="margin-top: 20px;">
                <div class="sub-section-title">Ekuitas</div>
                ${isAggregated ? `
                  ${abs.ekuitas.map(item => `
                    <div class="item-row">
                      <span>${item.typeName}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                ` : `
                  ${bs.ekuitas.map(item => `
                    <div class="item-row">
                      <span>${item.code} - ${item.name}</span>
                      <span class="font-mono">${formatRupiah(item.balance)}</span>
                    </div>
                  `).join('')}
                `}
                <div class="total-sub">
                  <span>Total Ekuitas</span>
                  <span class="font-mono">${formatRupiah(isAggregated ? abs.totalEkuitas : bs.totalEkuitas)}</span>
                </div>
              </div>
              
              <!-- TOTAL LIABILITAS & EKUITAS -->
              <div class="total-box pasiva">
                <span>TOTAL LIABILITAS & EKUITAS</span>
                <span class="val font-mono">${formatRupiah(isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)}</span>
              </div>
            </div>
          </div>
          
          <!-- PDA Check -->
          <div class="equation-check ${Math.abs((isAggregated ? abs.totalAset : bs.totalAset) - (isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)) < 1 ? 'balanced' : 'unbalanced'}">
            PERSAMAAN DASAR AKUNTANSI: Aset (${formatRupiah(isAggregated ? abs.totalAset : bs.totalAset)}) = Liabilitas & Ekuitas (${formatRupiah(isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)})
            <span>[${Math.abs((isAggregated ? abs.totalAset : bs.totalAset) - (isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)) < 1 ? 'SEIMBANG / BALANCED' : 'TIDAK SEIMBANG / OUT OF BALANCE'}]</span>
          </div>

          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div id="reports-section" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Laporan Keuangan Otomatis</h2>
          <p className="text-slate-500 text-sm">Disusun secara real-time berdasarkan Standar Akuntansi Keuangan (SAK) Indonesia</p>
        </div>

        {/* Report Selector Tabs */}
        <div className="bg-slate-100 p-1 rounded-xl flex gap-1 self-start md:self-auto border border-slate-200">
          <button
            onClick={() => setActiveReport('laba_rugi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeReport === 'laba_rugi' 
                ? 'bg-white text-sky-700 shadow-xs' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Laba Rugi
          </button>
          <button
            onClick={() => setActiveReport('neraca')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeReport === 'neraca' 
                ? 'bg-white text-sky-700 shadow-xs' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Neraca Posisi Keuangan
          </button>
          <button
            onClick={() => setActiveReport('neraca_saldo')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeReport === 'neraca_saldo' 
                ? 'bg-white text-sky-700 shadow-xs' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Neraca Saldo
          </button>
        </div>
      </div>

      {/* Main Report Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-md p-6 md:p-8 space-y-6 relative overflow-hidden">
        
        {/* Toolbar with Filter & Print Button */}
        {(activeReport === 'laba_rugi' || activeReport === 'neraca') && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 border border-slate-200/60 p-4 rounded-xl mb-4">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-sky-600" />
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Pilih Tahun Laporan:</label>
              <select
                value={activeReport === 'laba_rugi' ? labaRugiYear : neracaYear}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (activeReport === 'laba_rugi') {
                    setLabaRugiYear(val);
                  } else {
                    setNeracaYear(val);
                  }
                }}
                className="bg-white border border-slate-200 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 cursor-pointer shadow-2xs"
              >
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={activeReport === 'laba_rugi' ? handlePrintLabaRugi : handlePrintNeraca}
              className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold border border-slate-200 transition-colors shadow-xs cursor-pointer w-full sm:w-auto justify-center animate-in fade-in duration-200"
            >
              <Printer className="w-4 h-4 text-indigo-600" />
              Cetak Laporan
            </button>
          </div>
        )}

        {/* Report Header Block */}
        <div className="text-center border-b border-slate-200 pb-6">
          <h3 className="text-xl font-bold text-slate-900 tracking-wide uppercase">PT. JAYAPURA TRANSPORT</h3>
          <p className="text-sm font-semibold text-sky-700 uppercase tracking-widest mt-1">
            {activeReport === 'laba_rugi' && 'Laporan Laba Rugi'}
            {activeReport === 'neraca' && 'Laporan Posisi Keuangan (Neraca)'}
            {activeReport === 'neraca_saldo' && 'Neraca Saldo (Trial Balance)'}
          </p>
          <p className="text-xs text-slate-400 font-mono mt-1">
            {activeReport === 'laba_rugi' && `Periode: 1 Januari ${labaRugiYear} s.d. 31 Desember ${labaRugiYear} • Rupiah (Rp)`}
            {activeReport === 'neraca' && `Periode Per 31 Desember ${neracaYear} • Rupiah (Rp)`}
            {activeReport === 'neraca_saldo' && `Periode Berakhir per 31 Desember ${currentYear} • Rupiah (Rp)`}
          </p>
        </div>

        {/* 1. REPORT: LABA RUGI */}
        {activeReport === 'laba_rugi' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            {/* 1. Pendapatan Usaha */}
            {renderCategoryResult(
              "1. Pendapatan Usaha (Kode 41)",
              is.pendapatanUsaha,
              "Belum ada pendapatan usaha yang dicatat."
            )}

            {/* 2. Beban HPP */}
            {renderCategoryResult(
              "2. Beban Harga Pokok Penjualan (HPP - Kode 51)",
              is.bebanHpp,
              "Belum ada beban HPP yang dicatat."
            )}

            {/* Laba Kotor */}
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex justify-between items-center text-xs font-bold shadow-xs">
              <span className="text-slate-800 uppercase tracking-wider">= LABA KOTOR (Gross Profit)</span>
              <span className="font-mono text-slate-950 text-sm">{formatRupiah(is.labaKotor)}</span>
            </div>

            {/* 3. Beban Operasional */}
            {renderCategoryResult(
              "3. Beban Operasional (Kode 61)",
              is.bebanOperasional,
              "Belum ada beban operasional yang dicatat."
            )}

            {/* Laba Operasional */}
            <div className="p-3.5 bg-slate-50 border border-slate-200/50 rounded-xl flex justify-between items-center text-xs font-bold">
              <span className="text-slate-700 uppercase tracking-wider font-semibold">= LABA OPERASIONAL (Operating Profit)</span>
              <span className="font-mono text-slate-900">{formatRupiah(is.labaOperasional)}</span>
            </div>

            {/* 4. Pendapatan Di Luar Usaha */}
            {renderCategoryResult(
              "4. Pendapatan Di Luar Usaha (Kode 71)",
              is.pendapatanLain,
              "Belum ada pendapatan di luar usaha yang dicatat."
            )}

            {/* 5. Beban Di Luar Usaha */}
            {renderCategoryResult(
              "5. Beban Di Luar Usaha (Kode 81)",
              is.bebanLain,
              "Belum ada beban di luar usaha yang dicatat."
            )}

            {/* Net Income Summary */}
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4 ${
              is.labaBersih >= 0 
                ? 'bg-emerald-50 border-emerald-100 text-emerald-900' 
                : 'bg-rose-50 border-rose-100 text-rose-900'
            }`}>
              <div>
                <h5 className="text-xs uppercase font-bold text-slate-500 tracking-widest font-mono">Laba (Rugi) Bersih Periode Berjalan</h5>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">Sesuai dengan standardisasi multi-step SAK Indonesia</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold font-mono underline decoration-double">
                  {formatRupiah(is.labaBersih)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2. REPORT: NERACA */}
        {activeReport === 'neraca' && (
          <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
            {/* SAK Aggregation Toggle Control */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-blue-100 rounded text-blue-700">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-slate-800">Standardisasi Penyajian SAK Indonesia</p>
                  <p className="text-[10px] text-slate-400">Pengelompokan otomatis akun detail ke level Tipe Akun (Neraca Teragregasi)</p>
                </div>
              </div>
              <div className="flex gap-1.5 self-start sm:self-auto">
                <button
                  onClick={() => setIsAggregated(true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                    isAggregated 
                      ? 'bg-blue-700 text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Teragregasi SAK (Default)
                </button>
                <button
                  onClick={() => setIsAggregated(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                    !isAggregated 
                      ? 'bg-blue-700 text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  Buku Pembantu Detail
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2 items-stretch">
              
              {/* Left Column: ASET */}
              <div className="flex flex-col justify-between space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-1.5 mb-3 font-mono">ASET</h4>
                  
                  {/* Aset Lancar */}
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-bold text-slate-500 uppercase font-mono pl-2 block">Aset Lancar</span>
                    {isAggregated ? (
                      abs.asetLancar.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-700 font-medium">{item.typeName}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    ) : (
                      bs.asetLancar.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-600">{item.code} - {item.name}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    )}
                    <div className="flex justify-between text-xs font-bold pl-4 pt-1.5 border-t border-slate-100">
                      <span>Total Aset Lancar</span>
                      <span className="font-mono">{formatRupiah(isAggregated ? abs.totalAsetLancar : bs.totalAsetLancar)}</span>
                    </div>
                  </div>

                  {/* Aset Tidak Lancar */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-500 uppercase font-mono pl-2 block">Aset Tidak Lancar</span>
                    {isAggregated ? (
                      <>
                        {abs.asetTetap.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                            <span className="text-slate-700 font-medium">{item.typeName}</span>
                            <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                          </div>
                        ))}
                        {abs.akumulasiPenyusutan.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 text-rose-600 font-medium hover:bg-slate-50">
                            <span>Minus: {item.typeName}</span>
                            <span className="font-mono">({formatRupiah(item.balance)})</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <>
                        {bs.asetTetap.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                            <span className="text-slate-600">{item.code} - {item.name}</span>
                            <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                          </div>
                        ))}
                        {bs.akumulasiPenyusutan.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 text-rose-600 font-medium hover:bg-slate-50">
                            <span>Minus: {item.code} - {item.name}</span>
                            <span className="font-mono">({formatRupiah(item.balance)})</span>
                          </div>
                        ))}
                      </>
                    )}
                    <div className="flex justify-between text-xs font-bold pl-4 pt-1.5 border-t border-slate-100">
                      <span>Total Aset Tidak Lancar Neto</span>
                      <span className="font-mono">
                        {formatRupiah(
                          isAggregated 
                            ? abs.totalAsetTetap - abs.totalAkumulasiPenyusutan 
                            : bs.totalAsetTetap - bs.totalAkumulasiPenyusutan
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Total Aset */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 flex justify-between items-center text-sm font-extrabold text-blue-900 font-mono shadow-2xs mt-auto">
                  <span>TOTAL ASET</span>
                  <span className="underline decoration-double text-base font-bold font-mono">
                    {formatRupiah(isAggregated ? abs.totalAset : bs.totalAset)}
                  </span>
                </div>
              </div>

              {/* Right Column: LIABILITAS DAN EKUITAS */}
              <div className="flex flex-col justify-between space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-1.5 mb-3 font-mono">LIABILITAS & EKUITAS</h4>
                  
                  {/* Liabilitas Jangka Pendek */}
                  <div className="space-y-2 mb-4">
                    <span className="text-xs font-bold text-slate-500 uppercase font-mono pl-2 block">Liabilitas Jangka Pendek</span>
                    {isAggregated ? (
                      abs.liabilitasJangkaPendek.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-700 font-medium">{item.typeName}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    ) : (
                      bs.liabilitasJangkaPendek.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-600">{item.code} - {item.name}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    )}
                    {(isAggregated ? abs.liabilitasJangkaPendek.length : bs.liabilitasJangkaPendek.length) === 0 && (
                      <div className="text-center py-1.5 text-slate-400 text-[11px] italic">
                        Tidak ada liabilitas jangka pendek.
                      </div>
                    )}
                    <div className="flex justify-between text-xs font-bold pl-4 pt-1.5 border-t border-slate-100">
                      <span>Total Liabilitas Jangka Pendek</span>
                      <span className="font-mono">{formatRupiah(isAggregated ? abs.totalLiabilitasJangkaPendek : bs.totalLiabilitasJangkaPendek)}</span>
                    </div>
                  </div>

                  {/* Liabilitas Jangka Panjang */}
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-bold text-slate-500 uppercase font-mono pl-2 block">Liabilitas Jangka Panjang</span>
                    {isAggregated ? (
                      abs.liabilitasJangkaPanjang.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-700 font-medium">{item.typeName}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    ) : (
                      bs.liabilitasJangkaPanjang.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-600">{item.code} - {item.name}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    )}
                    {(isAggregated ? abs.liabilitasJangkaPanjang.length : bs.liabilitasJangkaPanjang.length) === 0 && (
                      <div className="text-center py-1.5 text-slate-400 text-[11px] italic">
                        Tidak ada liabilitas jangka panjang.
                      </div>
                    )}
                    <div className="flex justify-between text-xs font-bold pl-4 pt-1.5 border-t border-slate-100">
                      <span>Total Liabilitas Jangka Panjang</span>
                      <span className="font-mono">{formatRupiah(isAggregated ? abs.totalLiabilitasJangkaPanjang : bs.totalLiabilitasJangkaPanjang)}</span>
                    </div>
                  </div>

                  {/* Combined Total Liabilitas */}
                  <div className="flex justify-between text-xs font-extrabold pl-2 py-2 border-t-2 border-dashed border-slate-200 bg-slate-50/50 mb-6 rounded px-2">
                    <span className="uppercase tracking-wider">Total Liabilitas</span>
                    <span className="font-mono">{formatRupiah(isAggregated ? abs.totalLiabilitas : bs.totalLiabilitas)}</span>
                  </div>

                  {/* Ekuitas */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-500 uppercase font-mono pl-2 block">Ekuitas</span>
                    {isAggregated ? (
                      abs.ekuitas.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-700 font-medium">{item.typeName}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    ) : (
                      bs.ekuitas.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs pl-4 py-0.5 hover:bg-slate-50">
                          <span className="text-slate-600">{item.code} - {item.name}</span>
                          <span className="font-mono text-slate-800">{formatRupiah(item.balance)}</span>
                        </div>
                      ))
                    )}
                    <div className="flex justify-between text-xs font-bold pl-4 pt-1.5 border-t border-slate-100">
                      <span>Total Ekuitas</span>
                      <span className="font-mono">{formatRupiah(isAggregated ? abs.totalEkuitas : bs.totalEkuitas)}</span>
                    </div>
                  </div>
                </div>

                {/* Total Liabilitas & Ekuitas */}
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 flex justify-between items-center text-sm font-extrabold text-emerald-900 font-mono shadow-2xs mt-auto">
                  <span>TOTAL LIABILITAS & EKUITAS</span>
                  <span className="underline decoration-double text-base font-bold font-mono">
                    {formatRupiah(isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)}
                  </span>
                </div>
              </div>
            </div>

            {/* Balance check alert */}
            <div className={`mt-6 p-3 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-2 text-xs font-bold font-mono text-center ${
              Math.abs((isAggregated ? abs.totalAset : bs.totalAset) - (isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)) < 1 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-rose-100 text-rose-800 animate-pulse'
            }`}>
              <span>• PERSAMAAN DASAR AKUNTANSI: Aset ({formatRupiah(isAggregated ? abs.totalAset : bs.totalAset)}) = Liabilitas & Ekuitas ({formatRupiah(isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)})</span>
              <span className="bg-white/50 px-2 py-0.5 rounded text-[10px]">
                [{Math.abs((isAggregated ? abs.totalAset : bs.totalAset) - (isAggregated ? abs.totalLiabilitasDanEkuitas : bs.totalLiabilitasDanEkuitas)) < 1 ? 'SEIMBANG / BALANCED' : 'TIDAK SEIMBANG'}]
              </span>
            </div>
          </div>
        )}

        {/* 3. REPORT: NERACA SALDO */}
        {activeReport === 'neraca_saldo' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 px-4">Kode Akun</th>
                    <th className="py-2.5 px-4">Nama Akun Akuntansi</th>
                    <th className="py-2.5 px-4 text-right w-36">Debit (Rp)</th>
                    <th className="py-2.5 px-4 text-right w-36">Kredit (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {tb.rows.map((row, idx) => (
                    <tr key={`${row.accountCode}-${idx}`} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-600">{row.accountCode}</td>
                      <td className="py-2.5 px-4 text-slate-800 font-medium">{row.accountName}</td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-900">
                        {row.debit > 0 ? formatRupiah(row.debit) : '-'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-900">
                        {row.credit > 0 ? formatRupiah(row.credit) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-mono font-bold text-slate-800 border-t-2 border-slate-300">
                    <td colSpan={2} className="py-3 px-4 text-right uppercase text-[10px]">Total Saldo:</td>
                    <td className="py-3 px-4 text-right text-indigo-700">{formatRupiah(tb.totalDebit)}</td>
                    <td className="py-3 px-4 text-right text-indigo-700">{formatRupiah(tb.totalCredit)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="text-[10px] text-slate-400 font-mono italic text-center">
              * Neraca Saldo mencerminkan seluruh pemindahan buku (posting) dari Jurnal Umum. Total Debit dan Kredit wajib bernilai sama.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
