import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const geminiApiKey = process.env.GEMINI_API_KEY || '';
let ai: GoogleGenAI | null = null;

if (geminiApiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini SDK successfully initialized on server-side.');
  } catch (err) {
    console.error('Failed to initialize Gemini SDK:', err);
  }
} else {
  console.warn('GEMINI_API_KEY environment variable is not defined.');
}

// API Route: AI Accountant Assistant
app.post('/api/chat', async (req, res) => {
  if (!ai) {
    return res.status(500).json({
      error: 'Asisten AI belum terkonfigurasi. Silakan tambahkan GEMINI_API_KEY di Settings > Secrets.',
    });
  }

  const { message, history, financialContext } = req.body;

  try {
    // We will build a system instruction that contains the current financial status
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    // Add current user message
    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const contextText = JSON.stringify(financialContext || {}, null, 2);

    const systemInstruction = `Anda adalah Akuntan Profesional SAK (Standar Akuntansi Keuangan) Indonesia dan konsultan Sistem Informasi Akuntansi (SIA) khusus untuk PT. Jayapura Transport (perusahaan jasa pengiriman BBM di Jayapura, Papua).
Armada truk tangki BBM digunakan untuk mengangkut BBM dari Depot Pertamina ke pelanggan/SPBU.

Konteks Keuangan PT. Jayapura Transport saat ini:
${contextText}

Gunakan informasi ini untuk menjawab pertanyaan pengguna dengan gaya bahasa yang profesional, formal, analitis, dan sangat teliti terhadap angka.
Tugas utama Anda:
1. Membantu analisis laporan keuangan (Laba Rugi, Neraca, Buku Besar, Penyusutan).
2. Membantu pencatatan transaksi secara verbal. Jika pengguna menyebutkan suatu transaksi baru (misalnya: "Beli solar Rp 10.000.000 tunai" atau "Terima tagihan servis truk Rp 4.000.000 dari Bengkel Papua"), Anda HARUS mengusulkan pencatatan jurnal umum berpasangan (Double-Entry) yang tepat dengan kode akun yang sesuai dari CoA yang tersedia di konteks.
3. Anda harus menyertakan usulan transaksi tersebut dalam blok JSON khusus di akhir respon Anda agar aplikasi dapat mendeteksinya secara otomatis dan menawarkan tombol "Terapkan Jurnal" ke pengguna.

Format usulan transaksi JSON di akhir respon Anda (jika ada transaksi baru):
PROPOSAL_JURNAL_START
{
  "date": "YYYY-MM-DD",
  "description": "Penjelasan singkat transaksi",
  "reference": "Referensi dokumen atau nama SPBU",
  "entries": [
    { "accountCode": "KODE_AKUN", "debit": NILAI, "credit": 0 },
    { "accountCode": "KODE_AKUN", "debit": 0, "credit": NILAI }
  ]
}
PROPOSAL_JURNAL_END

Pastikan nilai total Debit dan Kredit seimbang (balance).
CoA PT. Jayapura Transport:
- 1101: Kas & Bank (Normal: Debit)
- 1102: Piutang Usaha (Normal: Debit)
- 1103: Perlengkapan Suku Cadang (Normal: Debit)
- 1201: Armada Truk Tangki (Normal: Debit)
- 1202: Akumulasi Penyusutan Armada (Normal: Kredit)
- 2101: Utang Usaha (Normal: Kredit)
- 2102: Utang Gaji (Normal: Kredit)
- 2103: Utang Pajak (Normal: Kredit)
- 3101: Modal Saham (Normal: Kredit)
- 3102: Laba Ditahan (Normal: Kredit)
- 4101: Pendapatan Jasa Pengiriman BBM (Normal: Kredit)
- 5101: Beban Bahan Bakar (Solar) (Normal: Debit)
- 5102: Beban Uang Jalan Sopir (Normal: Debit)
- 5103: Beban Perbaikan & Pemeliharaan (Normal: Debit)
- 5104: Beban Gaji Karyawan (Normal: Debit)
- 5105: Beban Penyusutan Armada (Normal: Debit)
- 5106: Beban Administrasi & Umum (Normal: Debit)

Jika data transaksi dari pengguna kurang lengkap (misal: nominal atau cara pembayaran tunai/kredit), tanyakan dengan sopan dan buat estimasi jurnalan sementara.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: formattedHistory,
      config: {
        systemInstruction,
        temperature: 0.2, // low temperature for precise calculations and reporting
      },
    });

    const replyText = response.text || 'Maaf, saya tidak dapat memproses tanggapan saat ini.';

    res.json({ text: replyText });
  } catch (error: any) {
    console.error('Error contacting Gemini API:', error);
    res.status(500).json({
      error: 'Terjadi kesalahan saat memproses permintaan dengan AI: ' + (error.message || error),
    });
  }
});

// Setup Vite development server or production build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite dev middleware loaded.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static build serving loaded.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PT. Jayapura Transport SIA Server running on port ${PORT}`);
  });
}

startServer();
