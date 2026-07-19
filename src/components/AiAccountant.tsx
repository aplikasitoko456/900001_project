import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Transaction, JournalEntryLine, Account } from '../types';
import { DEFAULT_ACCOUNTS, generateIncomeStatement, generateBalanceSheet, formatRupiah, computeAccountBalance } from '../data/accountingData';
import { fetchAccountsFromDb } from '../lib/supabase';
import { Send, Bot, User, Sparkles, Check, ChevronRight, AlertCircle, FileText, Terminal } from 'lucide-react';

interface AiAccountantProps {
  transactions: Transaction[];
  onAddTransaction: (newTx: Transaction) => void;
}

export default function AiAccountant({ transactions, onAddTransaction }: AiAccountantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Halo! Saya adalah Akuntan Profesional AI khusus untuk PT. Jayapura Transport. \n\nSaya memiliki akses penuh ke laporan keuangan dan transaksi harian perusahaan saat ini. Anda bisa menanyakan analisis performa usaha, rasio neraca, atau meminta saya mencatatkan jurnal otomatis secara verbal. \n\n**Contoh pertanyaan:**\n- "Analisis Laporan Laba Rugi kita saat ini."\n- "Berapa rasio beban solar terhadap total pendapatan?"\n- "Tolong catat transaksi: Tanggal 15 Jan, terima tagihan solar industri Rp 20.000.000 secara kredit."',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeProposal, setActiveProposal] = useState<any>(null);
  const [accountsList, setAccountsList] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Accounts dynamically
  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const list = await fetchAccountsFromDb();
        if (list && list.length > 0) {
          setAccountsList(list);
        }
      } catch (e) {
        console.error('Failed to load accounts in AI Accountant:', e);
      }
    };
    loadAccounts();
  }, [transactions]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Extract transaction proposals from AI text responses
  const parseResponseForProposal = (text: string) => {
    const startIndex = text.indexOf('PROPOSAL_JURNAL_START');
    const endIndex = text.indexOf('PROPOSAL_JURNAL_END');
    
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      try {
        const jsonString = text.substring(startIndex + 'PROPOSAL_JURNAL_START'.length, endIndex).trim();
        const proposalData = JSON.parse(jsonString);
        return {
          cleanText: text.replace(/PROPOSAL_JURNAL_START[\s\S]*?PROPOSAL_JURNAL_END/, '').trim(),
          proposal: proposalData
        };
      } catch (err) {
        console.error('Failed to parse suggested journal from AI:', err);
      }
    }
    return { cleanText: text, proposal: null };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsgText = input;
    const userMsgId = 'msg-' + Date.now();
    const timestamp = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Append user message
    setMessages(prev => [...prev, {
      id: userMsgId,
      sender: 'user',
      text: userMsgText,
      timestamp
    }]);
    
    setInput('');
    setIsLoading(true);
    setActiveProposal(null);

    // Prepare full financial context to feed into Gemini so it knows the EXACT state of the company
    const is = generateIncomeStatement(transactions);
    const bs = generateBalanceSheet(transactions);
    
    const financialContext = {
      transactionsCount: transactions.length,
      revenueStatement: {
        totalPendapatan: is.totalPendapatan,
        totalBeban: is.totalBeban,
        labaBersih: is.labaBersih,
        bebanBreakdown: is.beban.map(b => ({ nama: b.name, saldo: b.balance }))
      },
      balanceSheet: {
        totalAset: bs.totalAset,
        totalLiabilitas: bs.totalLiabilitas,
        totalEkuitas: bs.totalEkuitas,
        kasDanBank: computeAccountBalance('1101', transactions, accountsList),
        piutangUsaha: computeAccountBalance('1102', transactions, accountsList),
        utangUsaha: computeAccountBalance('2101', transactions, accountsList)
      }
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsgText,
          history: messages.slice(-10), // send last 10 messages for conversation state
          financialContext
        })
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi asisten server.');
      }

      const data = await response.json();
      
      // Parse if there are any proposal journal JSON tags
      const { cleanText, proposal } = parseResponseForProposal(data.text);

      setMessages(prev => [...prev, {
        id: 'msg-ai-' + Date.now(),
        sender: 'assistant',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }]);

      if (proposal) {
        setActiveProposal(proposal);
      }

    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: 'msg-err-' + Date.now(),
        sender: 'assistant',
        text: 'Maaf, terjadi masalah koneksi atau konfigurasi saat memproses permintaan Anda. Pastikan GEMINI_API_KEY telah dikonfigurasi di Settings > Secrets.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const applySuggestedProposal = () => {
    if (!activeProposal) return;

    const newTx: Transaction = {
      id: 'TX-AI-' + Math.floor(1000 + Math.random() * 9000),
      date: activeProposal.date || new Date().toISOString().split('T')[0],
      description: activeProposal.description || 'Pencatatan Otomatis AI',
      reference: activeProposal.reference || 'AI Assistant',
      entries: activeProposal.entries.map((e: any) => ({
        accountCode: e.accountCode,
        debit: Number(e.debit) || 0,
        credit: Number(e.credit) || 0
      }))
    };

    onAddTransaction(newTx);
    setActiveProposal(null);

    // Append confirmation message in chat
    setMessages(prev => [...prev, {
      id: 'msg-applied-' + Date.now(),
      sender: 'assistant',
      text: `✅ **Jurnal Transaksi Berhasil Diterapkan Ke Sistem!**\n\nTransaksi berikut telah sukses dibukukan:\n- **ID**: ${newTx.id}\n- **Deskripsi**: *${newTx.description}*\n- **Tanggal**: ${newTx.date}\n- **Total Nominal**: ${formatRupiah(newTx.entries.reduce((sum, e) => sum + e.debit, 0))}\n\nSilakan cek tab **Buku Jurnal** atau **Buku Besar** untuk mengonfirmasi mutasi saldo.`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }]);
  };

  return (
    <div id="ai-accountant-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)] min-h-[500px]">
      
      {/* Left Chat Window (2 Columns) */}
      <div className="lg:col-span-2 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden h-full">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-full shrink-0">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Akuntan AI Profesional</h3>
              <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                Terhubung dengan Laporan Keuangan Real-Time SAK
              </p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isAi = msg.sender === 'assistant';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${
                  isAi ? 'bg-blue-700' : 'bg-slate-700'
                }`}>
                  {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 shadow-xs ${
                  isAi 
                    ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-none' 
                    : 'bg-blue-700 text-white rounded-tr-none'
                }`}>
                  <div className="whitespace-pre-line prose max-w-none">
                    {/* Simplified formatting render */}
                    {msg.text.split('\n').map((line, lIdx) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <strong key={lIdx} className="block mt-1">{line.replace(/\*\*/g, '')}</strong>;
                      }
                      if (line.startsWith('- ')) {
                        return <li key={lIdx} className="list-disc ml-4 mt-0.5">{line.substring(2)}</li>;
                      }
                      return <span key={lIdx} className="block">{line}</span>;
                    })}
                  </div>
                  <span className={`block text-[9px] font-mono mt-1 text-right ${
                    isAi ? 'text-slate-400' : 'text-blue-100'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
          
          {isLoading && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-2">
                <span>Asisten Akuntan sedang meneliti buku besar...</span>
                <span className="flex gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce duration-300"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce duration-300 delay-100"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce duration-300 delay-200"></span>
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white flex gap-2">
          <input
            type="text"
            required
            disabled={isLoading}
            placeholder="Ketik pertanyaan atau instruksi jurnal verbal di sini..."
            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 disabled:opacity-50"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Right Interaction Panel: Live Context & Proposal Jurnal (1 Column) */}
      <div className="space-y-4 h-full overflow-y-auto">
        
        {/* Dynamic Journal Proposal Card */}
        {activeProposal ? (
          <div className="bg-gradient-to-br from-indigo-50 to-white border-2 border-indigo-200 rounded-2xl p-5 shadow-lg space-y-4 animate-in slide-in-from-right duration-200">
            <div className="flex items-center gap-2 text-indigo-800">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 animate-bounce" />
              <h4 className="text-xs font-bold uppercase tracking-wider font-mono">Usulan Jurnal Masuk (AI)</h4>
            </div>
            
            <div className="bg-white border border-indigo-100 rounded-xl p-3 space-y-2">
              <p className="text-xs font-semibold text-slate-700">{activeProposal.description}</p>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Tgl: {activeProposal.date}</span>
                <span>Ref: {activeProposal.reference || '-'}</span>
              </div>
            </div>

            {/* Proposal ledger preview */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white text-[11px]">
              <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 text-[9px] font-bold font-mono text-slate-400 uppercase">
                Pratinjau Jurnal Berpasangan
              </div>
              <div className="divide-y divide-slate-100">
                {activeProposal.entries?.map((ent: any, idx: number) => {
                  const account = accountsList.find(a => (a.account_code || a.code) === ent.accountCode);
                  const isCredit = ent.credit > 0;
                  return (
                    <div key={idx} className="p-2.5 flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 font-mono text-[10px]">
                          {ent.accountCode}
                        </span>
                        <span className={`text-slate-600 ${isCredit ? 'pl-4 italic' : 'font-semibold'}`}>
                          {account ? account.name : `Akun ${ent.accountCode}`}
                        </span>
                      </div>
                      <div className="text-right font-mono font-bold text-slate-900">
                        {ent.debit > 0 ? (
                          <span className="text-emerald-700">Dr {formatRupiah(ent.debit)}</span>
                        ) : (
                          <span className="text-indigo-700">Cr {formatRupiah(ent.credit)}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={applySuggestedProposal}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors shadow-md flex items-center justify-center gap-1 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Terapkan Jurnal Ke Ledger
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Status Sistem Akuntansi</h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Jumlah Transaksi:</span>
                <span className="font-mono font-bold text-slate-800">{transactions.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Beban Operasional:</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatRupiah(generateIncomeStatement(transactions).totalBeban)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
                <span>Rasio Laba Bersih:</span>
                <span className="font-mono text-emerald-600">
                  {generateIncomeStatement(transactions).totalPendapatan > 0 
                    ? ((generateIncomeStatement(transactions).labaBersih / generateIncomeStatement(transactions).totalPendapatan) * 100).toFixed(1)
                    : 0}%
                </span>
              </div>
            </div>
            
            <div className="text-[10px] text-slate-400 leading-relaxed font-mono bg-slate-50 border border-slate-100 rounded-xl p-3">
              <span className="font-semibold block mb-1">💡 Tips Interaksi AI:</span>
              Ketik rincian pengiriman BBM atau pembelian bahan bakar secara kasual, maka asisten AI akan menerjemahkannya ke jurnal debit/kredit seimbang untuk Anda terapkan di sini!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
