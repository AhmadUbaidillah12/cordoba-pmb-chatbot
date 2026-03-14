# AI PMB Assistant - Universitas Islam Cordoba

Proyek ini adalah final proyek dari kelas bersama Hacktive8 "AI Productivity and AI API Integration for Developers", sistem ini berupa **Landing Page Modern** yang terintegrasi dengan **AI Admission Assistant (Chatbot)** untuk melayani Penerimaan Mahasiswa Baru (PMB) Universitas Islam Cordoba Banyuwangi. Asisten AI dibangun menggunakan teknologi **Google Gemini AI**.

## 🌟 Fitur Utama

### 1. Landing Page Profesional

- **Tema Luxury Glossy Maroon** yang mewakili warna ikonik kampus.
- **Hero Banner Interaktif** dengan animasi _counter_ dan statistik kampus.
- **Navigasi Sticky & Smooth Scroll** untuk pengalaman pengguna yang nyaman.
- **Rincian Program Studi, Biaya Kuliah, dan Beasiswa** dengan desain grafis bergaya modern _card glassmorphism_.
- **Testimoni Mahasiswa** berbasis _slider carousel_ yang interaktif.
- **Responsive Web Design**, kompatibel dan rapi ketika dibuka melalui peramban HP Android/iOS maupun desktop.

### 2. Chatbot AI terintegrasi

- Menggunakan _Floating Action Button_ di pojok kanan bawah yang menampilkan _popup widget_ chat secara ringan (_slide-up animation_).
- **Format Chat Bubble Modern**, otomatis mengurai jeda paragraf panjang dari AI, dan memperhalus _plain text bullet-points_ agar rapi di baca tanpa mengganggu styling bawaan.
- **Sistem Prompt "Cordoba Chat AI",** disetel untuk memberikan jawaban berbahasa Indonesia yang sopan, ramah, dan ramah seperti _customer service_ profesional (tanpa markdown teknis).
- Indikator "Typing..." untuk _feedback_ aktivitas AI pada _frontend_.
- **History Konteks:** AI menulusuri kembali percakapan sebelumnya menggunakan _array payload conversation_ sehingga mengerti konteks tanya jawab berikutnya.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Vanilla), Vanilla JavaScript, FontAwesome Icons.
- **Backend:** Node.js, Express.js.
- **AI Integrasi:** `@google/genai` (Gemini API SDK).

## 🚀 Panduan Instalasi & Menjalankan Website

1. **Clone repository ini:**
   ```bash
   git clone <URL-REPO>
   cd chatbot-pmb-wave3
   ```
2. **Instal seluruh _dependencies_:**
   ```bash
   npm install
   ```
3. **Siapkan berkas Environment:**
   Buat file bernama `.env` di direktori proyek (_root_) anda dan tambahkan kredensial API Google Gemini Anda:
   ```env
   GEMINI_API_KEY=KODE_API_KEY_ANDA_DI_SINI
   PORT=3000
   ```
4. **Jalankan Aplikasi Mode Development:**
   ```bash
   npm start
   ```
   Aplikasi akan dimuat secara otomatis bila ada perubahan (dengan menggunakan Nodemon).
5. **Kunjungi Website:** Buka peramban (_web browser_) dan arahkan ke: `http://localhost:3000`

## 📂 Struktur Proyek Terpenting

- **`/public/index.html`** - Tampilan UI/HTML Landing Page & Chatbot
- **`/public/style.css`** - Semua _styling_ (animasi, _layouting_, & warna) untuk beranda web.
- **`/public/script.js`** - Logika fungsi di _frontend_ (termasuk DOM animasi, dan _fetch request_ ke API server lokal Node.js Anda).
- **`index.js`** - Logika _backend_ utama Express: menangani rute statik `public`, ekstrak _payload JSON_, dan _handler endpoint_ asisten AI `/chat`.
- **`.env`** _(ignored)_ - Pengaturan rahasia layanan (API keys).

---

_“Excellent in Science, Growth in Faith”_
**Universitas Islam Cordoba Banyuwangi**
