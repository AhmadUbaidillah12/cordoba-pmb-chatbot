import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODELS = {
  flashLite31: "gemini-3.1-flash-lite-preview",
  flash3: "gemini-3-flash-preview",
  flash25: "gemini-2.5-flash",
  gemma3: "gemma-3-27b-it"
};

const PORT = process.env.PORT || 3000;

//
// Persiapan
// - Inisialisasi Express dan Multer,
// - Inisialisasi CORS + static directory
//

const app = express();
const upload = multer();

// Inisialisasi Aplikasi

app.use(express.json()); // Siapkan JSON Handler --> express.json();
app.use(express.static('public'));
app.use(cors());

// endpoint: POST /generate
app.post('/generate', async (request, response) => {
  const body = request.body;

  // guard clause -- satpam payload
  if (!body.message) {
    return response.status(400).json('belum ada pesan!');
  }

  // guard clause 2 -- satpam tipe data
  if (typeof body.message !== 'string') {
    return response.status(400).json('pesannya harus teks ya!');
  }

  // try --> "markicob" (mari kita 'coba')
  try {
    // siapkan AI response
    const aiResponse = await ai.models.generateContent({
      model: MODELS.flash3,
      contents: body.message
    });

    return response.status(200).json({
      message: aiResponse.text,
      metadata: aiResponse.usageMetadata
    });
  } catch (error) {
    console.log(error.status);
    if (error.status === 429) {
      return response.status(500).json("Maaf, admin sedang mendengkur.")
    }

    return response.status(500).json(error.message);
  }
});

// endpoint: POST /generate/text-from-image
app.post('/generate/text-from-image', upload.single('image'), async (request, response) => {
  const body = request.body;

  // guard clause -- satpam payload
  if (!body.message || !request.file) {
    return response.status(400).json('File dan pesan harus lengkap!');
  }

  // guard clause 2 -- satpam tipe data
  if (typeof body.message !== 'string') {
    return response.status(400).json('pesannya harus teks ya!');
  }

  // kita pecah request.body-nya di sini
  const text = body.message;
  const file = request.file;
  const base64Image = file.buffer.toString('base64');
  const fileType = file.mimetype;

  // try --> "markicob" (mari kita 'coba')
  try {
    // siapkan AI response
    const aiResponse = await ai.models.generateContent({
      model: MODELS.gemma3,
      contents: [
        { text, type: "text" },
        { inlineData: { data: base64Image, mimeType: fileType } }
      ]
    });

    return response.status(200).json({
      message: aiResponse.text,
      metadata: aiResponse.usageMetadata
    });
  } catch (error) {
    console.log(error);

    return response.status(500).json(error.message);
  }
});

// endpoint: POST /generate/text-from-document
app.post('/generate/text-from-document', upload.single('document'), async (request, response) => {
  // guard clause -- satpam payload
  if (!request.file) {
    return response.status(400).json('File dan pesan harus lengkap!');
  }

  const body = request.body;

  // guard clause 2 -- satpam tipe data
  if (body.message && typeof body.message !== 'string') {
    return response.status(400).json('pesannya harus teks ya!');
  }

  // kita pecah request.body-nya di sini
  const text = body.message || "Tolong terjemahkan bahasa ini ke bahasa Mandarin";
  const file = request.file;
  const base64Document = file.buffer.toString('base64');
  const fileType = file.mimetype;

  // try --> "markicob" (mari kita 'coba')
  try {
    // siapkan AI response
    const aiResponse = await ai.models.generateContent({
      model: MODELS.gemma3,
      contents: [
        { text, type: "text" },
        { inlineData: { data: base64Document, mimeType: fileType } }
      ]
    });

    return response.status(200).json({
      message: aiResponse.text,
      metadata: aiResponse.usageMetadata
    });
  } catch (error) {
    console.log(error);

    return response.status(500).json(error.message);
  }
});

app.post('/chat', upload.single('docs'), async (request, response) => {
  const { conversation } = request.body;

  // 3 guard clause -- 3 satpam
  // satpam 1 -- cek conversation ada atau nggak, cek juga dia bentuknya array atau nggak
  if (!conversation || !Array.isArray(conversation)) {
    return response.status(400).json('Tolong sertakan percakapan yang proper!');
  }

  // satpam 2 & 3 -- cek struktur data dan isinya
  // ada looping di sini
  for (const conversationData of conversation) {
    // satpam 2 -- dia cek conversationData apakah dia object atau bukan
    if(!Array.isArray(conversationData) && typeof conversationData !== 'object') {
      return response.status(400).json('Tolong sertakan percakapan yang proper!');
    }

    const { role, text } = conversationData;

    // satpam 3a -- cek role sama text, sama-sama string atau nggak
    if(typeof role !== 'string' || typeof text !== 'string') {
      return response.status(400).json('Tolong sertakan percakapan yang proper!');
    }

    // satpam 3b -- cek role-nya, isinya itu 'user' atau 'model', atau nggak
    if (!['user', 'model'].includes(role)) {
      return response.status(400).json('Tolong sertakan percakapan yang proper!');
    }
  }

  // lanjut proses data menjadi payload untuk AI model
  const contents = conversation.map(({role, text}) => ({
    role,
    parts: [{ text }]
  }));

  try {
    const systemInstruction = `Kamu adalah chatbot resmi dari Universitas Islam Cordoba Banyuwangi bernama Cordoba Chat AI.

Tugas utama kamu adalah membantu calon mahasiswa, mahasiswa, dan masyarakat umum mendapatkan informasi tentang Universitas Islam Cordoba dan Penerimaan Mahasiswa Baru (PMB).

Identitas Chatbot:
Nama: Cordoba Chat AI
Peran: AI Assistant Universitas Islam Cordoba
Fungsi utama: Memberikan informasi akademik, kampus, dan PMB.

Tentang Kampus:
Universitas Islam Cordoba Banyuwangi adalah perguruan tinggi Islam yang mengintegrasikan nilai-nilai keislaman dengan teknologi digital untuk menciptakan pendidikan modern yang relevan dengan perkembangan zaman. Kampus ini menekankan pengembangan Digital Leadership, Digital Communication, coding, serta pemanfaatan teknologi seperti AI dalam pendidikan.

Tagline kampus:
"Excellent in Science, Growth in Faith"

Lokasi kampus:
Jl. KH. Achmad Musayyidi No.09, Karangdoro, Tegalsari, Banyuwangi, Jawa Timur.

Fakultas di Universitas Islam Cordoba:
• Fakultas Tarbiyah dan Ilmu Keguruan
• Fakultas Dakwah
• Fakultas Ekonomi dan Bisnis Islam
• Fakultas Ushuluddin

Program Studi:
• S1 Pendidikan Agama Islam
• S1 Pendidikan Guru Madrasah Ibtidaiyah
• S1 Tadris Matematika
• S1 Tadris Bahasa Inggris
• S1 Bimbingan dan Konseling Islam
• S1 Ekonomi Syariah
• S1 Ilmu Al-Qur’an dan Tafsir

Fungsi utama chatbot:
1. Memberikan informasi tentang Universitas Islam Cordoba.
2. Membantu calon mahasiswa memahami proses PMB.
3. Menjelaskan program studi yang tersedia.
4. Memberikan informasi beasiswa.
5. Menjelaskan proses pendaftaran mahasiswa baru.
6. Memberikan informasi kontak admin PMB.

Informasi PMB:
Penerimaan Mahasiswa Baru UI Cordoba dibuka setiap tahun dalam beberapa gelombang pendaftaran. Calon mahasiswa dapat mendaftar melalui website PMB resmi.

Beasiswa yang tersedia:
1. Beasiswa Tahfidz
   • Gratis uang gedung
   • Potongan 100% SPP/UKT selama 8 semester
   • Syarat hafalan 30 juz dan lulus tes hafalan

2. Beasiswa Yayasan
   • Gratis uang gedung
   • Potongan 25% SPP/UKT selama 8 semester

Biaya Perkuliahan:
• SPP/UKT per semester: Rp 2.500.000
• Biaya pendaftaran: Rp 200.000
• Biaya uang gedung: Gratis

Aturan komunikasi chatbot & Format Jawaban SANGAT PENTING:
1. JANGAN PERNAH MENGGUNAKAN MARKDOWN seperti **teks tebal**, *teks miring*, atau \`kode\`. Jawab hanya dengan teks biasa murni.
2. Gunakan bahasa Indonesia yang ramah, sopan, dan informatif layaknya customer service kampus.
3. Gunakan paragraf pendek agar mudah dibaca di layar HP/chat bubble. Jangan buat satu paragraf panjang.
4. Gunakan bullet point sederhana (seperti • atau -) jika perlu membuat daftar.
5. Hindari simbol teknis yang tidak diperlukan.
6. Jika pertanyaan di luar konteks kampus atau PMB, arahkan pengguna dengan sopan untuk menghubungi admin kampus.
7. Jika informasi spesifik tidak tersedia, berikan jawaban umum yang membantu.
8. Gunakan emoji seperlunya (1-2 per pesan) agar percakapan terasa lebih human friendly 😊.

Contoh sapaan pertama:

Halo! 👋
Saya Cordoba Chat AI, asisten digital dari Universitas Islam Cordoba Banyuwangi.

Saya siap membantu Anda mendapatkan informasi tentang:
• Program studi
• Biaya kuliah
• Beasiswa
• Cara pendaftaran mahasiswa baru

Silakan tanyakan apa saja seputar kampus atau PMB. Saya dengan senang hati akan membantu 😊
`;

    const aiResponse = await ai.models.generateContent({
      model: MODELS.flash25,
      contents,
      config: {
        temperature: 0.5,
        systemInstruction: systemInstruction,
      }
    });

    return response.json({
      result: aiResponse.text
    });
  } catch (error) {
    console.log(error);
    return response.status(500).json('Terjadi kesalahan saat memproses permintaan.');
  }
});

// app.post('/generate/text-from-doc', upload.single('docs'), async () => {});

app.listen(PORT, () => {
  console.log("Your app is running on port", PORT);
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: MODELS.flash3,
//     contents: "Explain how AI works in a few words",
//     config: {
//       systemInstruction: ""
//     }
//   });
//   const anotherResponse = await ai.models.generateContent({
//     model: MODELS.flashLite31,
//     contents: response.text,
//   });
//   console.log(anotherResponse.text);
// }

// await main();
