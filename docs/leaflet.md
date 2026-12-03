![1795787081991](image/leaflet/1795787081991.png)# 📄 Panduan & Konsep Konten Leaflet: Kasirra

> **Konsep Desain**: Brosur Lipat Tiga (*Tri-fold Leaflet*) atau Selebaran 2 Sisi (*A5 Flyer*)  
> **Target Audiens**: Pemilik Bisnis F&B, Kafe, Resto, Manajer Cabang, Investor & Penguji Capstone  
> **Brand Identity**: **Kasirra** — *"One Platform, Multiple Branches."*  
> **Developer**: *Created by Zalfa Sayfanah*

---

## 💡 Saran Struktur: Apakah Masalah & Solusi Perlu Dimasukkan?

**YA, SANGAT PERLU, tapi jangan berbentuk paragraf esai yang panjang.**  
Format terbaik untuk leaflet adalah **"Problem vs Solution" dalam bentuk 3 poin kontras (Pain Points ➡️ Value Proposition)**. 

Audiens atau calon klien hanya butuh waktu **5 detik pertama** untuk merasa *relate* dengan masalah operasional mereka (stok minus, uang kasir selisih, repot pantau cabang), lalu langsung melihat bahwa **Kasirra adalah jawaban tuntasnya**.

---

## 📐 Tata Letak & Rancangan Konten Leaflet

```
┌───────────────────────────┬───────────────────────────┬───────────────────────────┐
│         HALAMAN 1         │         HALAMAN 2         │         HALAMAN 3         │
│      (COVER DEPAN)        │     (MASALAH & SOLUSI)    │     (FITUR UNGGULAN)      │
│                           │                           │                           │
│  • Logo Kasirra           │  • 3 Masalah Klasik F&B   │  ⭐ Self-Service QR Meja   │
│  • Tagline Utama          │  • Kenapa Harus Kasirra?  │  ⭐ Smart Hybrid QRIS/Cash │
│  • Visual Mockup Kasir    │  • 1 Platform Multi-Cabang│  ⭐ Anti-Minus Stock Lock │
│                           │                           │  ⭐ Dual-Tone Chime Alert │
├───────────────────────────┼───────────────────────────┼───────────────────────────┤
│         HALAMAN 4         │         HALAMAN 5         │         HALAMAN 6         │
│       (FITUR UTAMA)       │   (KEAMANAN & KONTROL)    │   (CALL TO ACTION / CTA)  │
│                           │                           │                           │
│  • Kasir POS & Struk      │  • Multi-Role (RBAC)      │  • Link Demo Live         │
│  • Shift & Laci Kas Ketat │  • Audit Log Permanen     │  • Tech Stack Modern      │
│  • Laporan Laba Bersih    │  • Perlindungan RLS       │  • Kontak & Pengembang    │
└───────────────────────────┴───────────────────────────┴───────────────────────────┘
```

---

## 📝 Salinan Teks Siap Pakai (Copywriting Leaflet)

### 1. COVER DEPAN (Front Cover)
* **Visual**: Logo Kasirra (`LogoKasirra.png`) dengan tampilan mockup layar kasir POS & HP pelanggan.
* **Nama Produk**: **Kasirra**
* **Tagline**: *One Platform, Multiple Branches.*
* **Sub-headline**: *"Solusi Kasir & Manajemen Multi-Cabang Terpadu untuk Kafe, Resto, dan Retail Modern."*
* **Badge Keunggulan**:
  * 🚀 Siap Ekspansi Multi-Cabang
  * 📱 Fitur Self-Service Meja via QRIS & Tunai
  * 🔒 Anti-Minus Stok & Audit Kasir Otomatis

---

### 2. MASALAH & SOLUSI (Pain Points ➡️ The Kasirra Way)

| Masalah Klasik Bisnis Kafe / F&B ❌ | Solusi Tuntas Kasirra ✅ |
| :--- | :--- |
| **Stok Roti/Kopi Terjual Ganda (*Rush Hour*)**<br>Pencatatan manual di buku kasir membuat menu habis tetap terjual, berujung pembatalan dan komplain. | **Anti-Minus Realtime Atomic Lock**<br>Stok cabang otomatis terkunci di tingkat database saat transaksi dibuat. Mencegah *race condition* dan minus stok secara instan. |
| **Kebocoran Kasir & Uang Laci Sering Selisih**<br>Kasir bebas void tanpa izin, uang fisik tidak cocok dengan sistem saat pergantian shift. | **Shift & Laci Kas Disiplin dengan Audit Log**<br>Wajib modal awal, hitung kas riil saat tutup shift, void butuh otorisasi supervisor, dan setiap aktivitas tercatat permanen. |
| **Owner Buta Finansial Antar Cabang**<br>Harus menunggu rekap akhir bulan untuk tahu cabang mana yang profit dan mana yang boncos. | **Dashboard Keuangan Terpusat Realtime**<br>Owner bisa memantau omzet, HPP, margin laba kotor, dan laba bersih dari seluruh cabang dalam satu layar kapan saja. |

---

### 3. FITUR UNGGULAN / BINTANG (Star Features)
*Tampilkan bagian ini dengan visual box/highlight khusus karena fitur ini membedakan Kasirra dari POS konvensional:*

#### 🌟 1. Self-Service Order via QR Meja (Pesan Mandiri di HP)
* Pelanggan cukup scan QR code unik di meja menggunakan kamera HP tanpa perlu unduh aplikasi.
* Menu makanan/minuman, deskripsi, dan sisa stok cabang tampil langsung secara dinamis.

#### 🌟 2. Smart Hybrid Payment (QRIS Mayar + Otomatis Fallback Tunai)
* **Otomatis QRIS Mayar**: Pelanggan membayar langsung lewat QRIS dinamis di layar HP mereka.
* **Auto-Fallback Tunai**: Jika koneksi gateway pembayaran mengalami gangguan (*offline*), sistem secara cerdas membuat nota pesanan mandiri untuk diserahkan dan dibayar tunai di kasir. Tidak ada pesanan yang hilang atau terbuang!

#### 🌟 3. Notifikasi Lonceng Kasir dengan 2 Nada Khusus (*Dual-Chime*)
* **🔔 Nada Lonceng Meja (*Ting-Ting!*)**: Berbunyi di layar kasir ketika ada pesanan meja baru yang masuk dan perlu pelunasan tunai.
* **✨ Nada Lunas Ceria (*Ding-Dong-Ching!*)**: Berbunyi harmonis di kasir dan HP pelanggan begitu transaksi selesai disahkan.

---

### 4. FITUR UTAMA OPERASIONAL (Core POS Features)

* **⚡ Kasir POS Kilat & Cetak Struk Thermal**  
  Pencarian menu instan via nama/SKU, filter kategori, diskon teratur (maks. 10% wajib alasan), dan cetak struk format printer kasir (58mm/80mm).
* **⏱️ Manajemen Shift & Rekonsiliasi Kas Harian**  
  Pencatatan kas modal awal, akumulasi otomatis penjualan tunai & non-tunai, perhitungan otomatis selisih kas fisik (*shrinkage*), dan verifikasi kepala toko.
* **📦 Manajemen Katalog & Stok Cabang**  
  Pengaturan harga jual, harga modal (HPP rahasia), batas stok minimum dengan peringatan stok menipis, serta log penyesuaian stok (*stock adjustment*).
* **📊 Analitik & Laporan Keuangan Multi-Cabang**  
  Filter fleksibel (Harian, Mingguan, Bulanan, Custom), grafik tren omzet, produk terlaris (*best-seller*), breakdown metode pembayaran, dan ekspor data ke format CSV/Excel.

---

### 5. KEAMANAN & KONTROL HAK AKSES (Enterprise Security)

* **Role-Based Access Control (RBAC 3 Tingkat)**:
  * **Owner**: Akses tanpa batas, manajemen staf, laporan laba bersih, dan audit log.
  * **Kepala Toko**: Kontrol operasional cabang, stok, verifikasi shift kasir, dan penyesuaian harga.
  * **Kasir**: Operasional penjualan POS cepat, cetak struk, dan buka/tutup shift pribadi.
* **Keamanan Data Supabase Row Level Security (RLS)**: Staf satu cabang tidak bisa mengintip atau memodifikasi data cabang lain.

---

### 6. TEKNOLOGI & PROFIL PENGEMBANG (Back Cover / Footer)

* **Teknologi**:
  * *Frontend & Backend*: **Next.js 16 (App Router)**
  * *Database & Realtime*: **Supabase PostgreSQL & SSR**
  * *Payment Gateway*: **Mayar API V2 (QRIS)**
  * *Audio Engine*: **Web Audio API Native**
  * *Deployment*: **Netlify Cloud Platform**
* **Live Demo**: [poskasir.zalfaulislam.site](https://poskasir.zalfaulislam.site)
* **Kreator**: **Zalfa Sayfanah** (`@zalfasayfanah`)
* **Tagline Penutup**: *"Kasirra — Kembangkan Bisnis Kafe Multi-Cabang Anda Tanpa Hambatan."*

---

## 💡 Tips Praktis Saat Mendesain Leaflet:
1. **Gunakan Gambar Tangkapan Layar Asli**:
   - Taruh foto antarmuka Kasir POS yang bersih dan kartu pesanan meja di HP pelanggan.
   - Sertakan logo `LogoKasirra.png` di bagian header brosur.
2. **Gunakan Warna Brand Kasirra**:
   - Warna Utama: Amber / Warm Coffee Brown (`#b45309` / `#78350f`)
   - Warna Aksen: Emerald Green (untuk status lunas & profit) dan Stone/Putih bersih untuk latar belakang.
3. **Sertakan QR Code Nyata di Leaflet**:
   - Pasang QR code di pojok belakang leaflet yang mengarah langsung ke tautan demo [https://poskasir.zalfaulislam.site](https://poskasir.zalfaulislam.site) agar calon klien/penguji bisa langsung mencoba aplikasinya dari HP mereka!
