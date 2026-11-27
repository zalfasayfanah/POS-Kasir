# ☕ Lumbung Kopi dan Roti — Sistem POS Kasir Multi-Cabang
## Bahan Materi Presentasi Capstone Project

---

## 1. Masalah (Problem & Background)

### 📌 Latar Belakang Mitra
**Lumbung Kopi dan Roti** adalah bisnis F&B yang bergerak di bidang kedai kopi (*specialty coffee*) dan produk *artisan bakery*. Telah berkembang dan beroperasi selama lebih dari 3 tahun dengan **tiga cabang aktif** di kawasan strategis:
1. **Tebet (`TBT`)** — Cabang *flagship* dengan mobilitas pelanggan sangat padat.
2. **Bintaro (`BTR`)** — Cabang dengan target pasar keluarga & *work-from-cafe*.
3. **Depok (`DPK`)** — Cabang dekat area kampus dengan frekuensi pesanan tinggi.

Meski bisnis berkembang pesat, operasional di ketiga cabang masih berjalan secara konvensional dan terisolasi (*silo*). Tiap cabang menggunakan mesin kasir terpisah yang belum terhubung, pencatatan persediaan roti harian dari dapur pusat masih ditulis manual di buku stok fisik, serta rekapitulasi shift kasir dilakukan di atas lembaran kertas.

---

### 🚨 2 Masalah Inti

1. **Ketidaksinkronan Stok & Risiko Penjualan Ganda (*Race Condition*)**
   - **Kondisi di Lapangan:** Produk *bakery* dan *pastry* dikirim dari dapur pusat dengan jumlah terbatas setiap paginya. Karena pencatatan masih di buku kasir lokal, pada jam-jam sibuk (*rush hour*) ketika antrean kasir berjalan bersamaan, roti terakhir sering terjual dua kali oleh kasir yang berbeda.
   - **Dampak:** Kasir harus membatalkan pesanan di depan pelanggan yang sudah membayar, memicu komplain pelanggan, dan stok fisik di etalase kerap berstatus minus karena tidak adanya sistem penguncian stok bersamaan secara *real-time*.

2. **Kebocoran Finansial & Hilangnya Akuntabilitas Transaksi**
   - **Kondisi di Lapangan:** Nomor struk kasir masih ditulis manual sehingga sering terjadi nomor ganda atau nomor yang hilang tanpa jejak. Kasir bebas melakukan pembatalan (*void*) sepihak tanpa persetujuan penanggung jawab. Selain itu, uang fisik di laci kasir kerap tidak cocok dengan total penjualan tanpa ada kejelasan siapa staf yang bertanggung jawab pada jam tugas tersebut.
   - **Dampak:** Terjadi potensi selisih uang kas (*cash shrinkage*), transparansi margin laba tidak dapat dipantau oleh Owner karena kekhawatiran harga modal (HPP) bocor jika dicatat sembarangan, serta laporan performa antar cabang baru bisa direkap berhari-hari setelahnya.

---

## 2. Solusi

Membangun **Sistem POS (*Point of Sale*) Kasir Multi-Cabang Berbasis Web & Cloud** yang menghubungkan seluruh cabang Lumbung Kopi dan Roti secara terpusat dalam satu ekosistem *real-time*.

**Solusi Konkret yang Dihadirkan:**
- **Pencatatan Penjualan Cepat & Penomoran Struk Otomatis:** Menggantikan mesin kasir manual dengan antarmuka web POS modern yang menerbitkan nomor struk unik berurutan otomatis (`KODE-YYYYMMDD-NNNN`) dan terkunci per cabang per hari.
- **Integritas Stok Anti-Minus Berbasis Transaksi ACID:** Menerapkan sistem *concurrency control* (row-level locking) di tingkat database, sehingga stok roti/produk kemasan langsung terpotong akurat dan dijamin tidak akan pernah minus meski dua kasir menekan tombol bayar pada detik yang sama.
- **Standarisasi Shift & Akuntabilitas Kas:** Mewajibkan kasir membuka shift dengan kas awal terdata ($\le$ Rp2.000.000), menutup shift dengan hitungan fisik laci kasir (wajib mengisi catatan jika selisih $> \text{Rp20.000}$), dan diverifikasi oleh Kepala Toko.
- **Otorisasi Void Berjenjang & Jejak Audit Permanen:** Pembatalan hanya dapat dilakukan oleh Kepala Toko atau Owner dengan alasan minimal 10 karakter, otomatis mengembalikan stok fisik, dan tercatat permanen di *audit log*.
- **Isolasi Akses & Kerahasiaan Finansial:** Menerapkan *Role-Based Access Control* (RBAC) dan *Row Level Security* (RLS), sehingga kasir hanya melihat data cabangnya, sementara harga modal (HPP) dan kalkulasi margin laba kotor terkunci eksklusif untuk akun Owner.

---

## 3. Tech Stack & Alasan Pemilihan Berdasarkan Kondisi Mitra

Teknologi dipilih murni berdasarkan karakteristik operasional dan kebutuhan riil kedai kopi Lumbung Kopi dan Roti di lapangan:

| Teknologi / Tools | Peran | Alasan Pemilihan Berdasarkan Kondisi Mitra |
| :--- | :--- | :--- |
| **Next.js (App Router) & TypeScript** | *Fullstack Web Framework & Language* | **Antarmuka Kasir Cepat & Bebas Reload:** Di jam sibuk (*rush hour*), kasir tidak boleh terganggu oleh halaman yang lambat memuat (*loading/refresh*). Next.js App Router menghadirkan pengalaman SPA (*Single Page Application*) yang instan saat kasir mencari menu dan memproses keranjang. Server Actions memastikan kalkulasi sensitif (seperti laba kotor) diproses di server tanpa bocor ke peramban. TypeScript mencegah kesalahan *type error* atau bug saat input transaksi cepat di lapangan. |
| **Supabase (PostgreSQL, PL/pgSQL & RLS)** | *Database, Authentication & Security Layer* | **Sinkronisasi Multi-Cabang & Stok Terkunci Atomic:** Mitra memiliki 3 cabang fisik berbeda. PostgreSQL dipilih karena keandalan transaksi ACID. Melalui Stored Procedure `PL/pgSQL` dengan klausa `SELECT ... FOR UPDATE`, sistem mengunci baris stok pada saat checkout sehingga masalah rebutan roti terakhir terselesaikan tuntas. Ditambah *Row Level Security* (RLS), data cabang Tebet tidak akan tertukar dengan Bintaro, dan data sensitif (riwayat harga modal/HPP) otomatis tidak bisa diintip kasir dari *browser inspector*. |
| **Tailwind CSS v4 & Lucide Icons** | *Styling & Visual Design System* | **Ergonomi Kasir di Berbagai Layar:** Di meja kasir, perangkat yang digunakan bervariasi (mulai dari laptop, tablet hingga mini PC kasir). Tailwind CSS v4 memungkinkan perancangan layout POS yang adaptif, responsif, berukuran tombol sentuh yang nyaman (*touch-friendly*), serta kontras visual jelas di tengah pencahayaan kedai kopi yang hangat/temaram. |
| **Netlify** | *Cloud Hosting & Edge Network* | **Operasional Tanpa Tim IT Khusus (*Zero Maintenance*):** Mitra adalah UMKM F&B yang tidak memiliki teknisi server / DevOps *in-house*. Netlify dipilih karena menyediakan arsitektur *serverless* dengan *edge network* yang siap pakai, pembaruan otomatis via Git (*CI/CD*), memiliki performa *uptime* stabil, dan membebaskan mitra dari biaya sewa server mahal yang tidak efisien. |
| **Mayar API V2 Sandbox** | *Payment Gateway Integration (QRIS)* | **Gaya Hidup Pelanggan Cashless:** Mayoritas pelanggan kedai kopi di Tebet, Bintaro, dan Depok adalah anak muda dan pekerja yang terbiasa membayar non-tunai. Mayar dipilih untuk menerbitkan QRIS dinamis otomatis per transaksi, membebaskan kasir dari kebiasaan lama memeriksa mutasi rekening di ponsel toko yang rawan bukti transfer palsu. |

---

## 4. Fitur-Fitur Utama yang Sudah Berjalan

Seluruh alur operasional utama telah beroperasi 100% sesuai kebutuhan bisnis:

1. **Sistem Kasir POS Cepat (`/kasir`)**
   - Pemilihan produk dengan pencarian instan dan filter kategori (Minuman Racikan, Roti & Kue, Kemasan).
   - Pengingat stok *real-time* dengan pencegahan *checkout* jika stok produk fisik tidak mencukupi.
   - Pemberian diskon transaksi (maksimal 10% sesuai BR-06) dengan kewajiban mencantumkan alasan.
   - Pembayaran fleksibel: Tunai dengan kalkulator kembalian otomatis, atau QRIS.
   - Pencetakan struk transaksi bernomor urut resmi (`KODE-YYYYMMDD-NNNN`).

2. **Manajemen Shift Kasir (`/shift` & `/shift-cabang`)**
   - Buka shift mandiri oleh kasir dengan input kas awal (maksimal Rp2.000.000).
   - Validasi ketat: Kasir tidak dapat melayani transaksi POS bila belum membuka shift aktif.
   - Tutup shift dengan rekonsiliasi kas fisik di laci kasir; wajib menyertakan alasan bila terjadi selisih $> \text{Rp20.000}$.
   - Verifikasi shift oleh Kepala Toko atau Owner sebelum status shift ditutup final.

3. **Manajemen Stok Cabang (`/stok`)**
   - Pemantauan stok per cabang secara *live* dengan indikator peringatan stok menipis ($< 10$ pcs).
   - Formulir penyesuaian stok (Barang Masuk dari dapur pusat, Barang Rusak/Kedaluwarsa, atau Hasil *Stock Opname*) khusus untuk Kepala Toko dan Owner disertai pencatatan alasan.

4. **Pembatalan Transaksi / Void Resmi (`/transaksi`)**
   - Transaksi yang salah input dapat dibatalkan hanya oleh Kepala Toko cabangnya atau Owner.
   - Validasi ketat: Hanya transaksi lunas hari ini saat shift kasir bersangkutan masih berstatus buka.
   - Wajib mencantumkan alasan pembatalan minimal 10 karakter.
   - Mengembalikan stok barang fisik secara otomatis ke gudang cabang dan tercatat pada audit log.

5. **Laporan & Dashboard Analisis Multi-Cabang (`/laporan`)**
   - Filter tanggal fleksibel (hari ini, 7 hari terakhir, 30 hari terakhir, atau kustom rentang tanggal).
   - Pemantauan omzet penjualan per cabang bagi Kepala Toko dan Owner.
   - **Kerahasiaan Laba (Owner Only):** Perhitungan HPP (*Harga Pokok Penjualan*), laba kotor, dan persentase margin keuntungan hanya dapat diakses oleh Owner melalui penguncian level database.

6. **Pengaturan Akun & Audit Trail Permanen (`/pengaturan`)**
   - Manajemen staf cabang dengan isolasi 3 peran (Kasir, Kepala Toko, Owner) dan fitur aktivasi/nonaktif akun.
   - *Audit Log* yang bersifat *append-only* (tidak dapat diedit maupun dihapus oleh siapa pun) untuk merekam riwayat perubahan harga, stok, *void*, dan shift.

---

## 5. Peningkatan Fitur (Fitur Tambahan di Luar PRD)

Untuk memberikan nilai tambah kompetitif (*competitive edge*) dan efisiensi operasional bagi mitra, dibangun 5 fitur inovatif di luar spesifikasi awal PRD:

1. **Integrasi Pembayaran QRIS Dinamis & Webhook Real-time (Mayar API)**
   - Kasir dapat menerbitkan invoice QRIS dinamis langsung di layar POS.
   - Menggunakan status transaksi khusus `menunggu_bayar` dengan sistem *stok reservasi* agar barang pesanan tidak diserobot pelanggan lain selama pembayaran berlangsung.
   - Webhook otomatis yang mengubah status menjadi `lunas` dalam hitungan detik begitu dana terverifikasi masuk, tanpa kasir perlu menekan tombol konfirmasi ulang.

2. **Pemesanan Mandiri Meja Pelanggan (*Customer Self-Service Table Order* di `/order`)**
   - Pelanggan di cabang dapat memindai kode QR di meja (contoh: `/order?cabang=TBT&meja=05`) menggunakan *smartphone* pribadi.
   - Pelanggan dapat melihat katalog menu *real-time*, memesan makanan langsung dari tempat duduk tanpa harus berdesakan di meja kasir, dan kasir langsung menerima notifikasi pesanan meja masuk.

3. **Ekspor Laporan & Riwayat Transaksi ke Excel (`.xlsx`) & CSV**
   - Fitur sekali klik untuk mengunduh rekapitulasi data penjualan harian, perincian transaksi, dan rekonsiliasi shift ke format spreadsheet resmi (`.xlsx`).
   - Sangat membantu akuntan atau pemilik toko untuk pembukuan *offline* dan pelaporan pajak bulanan.

4. **Format Struk Kasir Standar Thermal 58mm & Cetak/Unduh PDF**
   - Tampilan struk belanja yang didesain khusus secara *monospaced* presisi mengikuti ukuran kertas printer kasir *thermal* 58mm standar F&B.
   - Mendukung cetak langsung ke printer kasir USB/Bluetooth serta tombol unduh format PDF sebagai salinan digital bagi pelanggan.

5. **Visualisasi Data Analitik Interaktif**
   - Dilengkapi grafik interaktif: tren omzet harian multi-cabang, diagram proporsi metode pembayaran (Tunai vs QRIS), dan peringkat 10 produk terlaris (*best-seller*).
   - Memudahkan pemilik mengambil keputusan bisnis strategis, seperti menentukan menu yang perlu diperbanyak produksinya oleh dapur pusat.

---

## 6. Proses Pengerjaan & Dinamika Tantangan (*Development Journey*)

Selama proses perancangan hingga implementasi dari awal (*scratch*), terdapat beberapa dinamika teknis yang dihadapi dan berhasil diatasi:

1. **Tantangan Masalah Konkurensi (*Race Condition*) Stok Terakhir**
   - *Tantangan:* Ketika dua kasir checkout produk dengan sisa 1 unit di detik yang sama, pengecekan stok biasa di level kode aplikasi (Next.js) berpotensi meloloskan kedua transaksi (stok menjadi $-1$).
   - *Solusi:* Memindahkan logika validasi dan pengurangan stok sepenuhnya ke dalam Stored Procedure PostgreSQL dengan mengunci baris data (`SELECT ... FOR UPDATE`). Transaksi dieksekusi secara *atomic*: jika satu item di keranjang gagal, seluruh transaksi di-*rollback* otomatis.

2. **Menjaga Kerahasiaan Harga Modal (HPP) Tanpa Celah di Browser**
   - *Tantangan:* Jika data HPP dikirim ke *frontend* lalu disembunyikan menggunakan CSS/kondisi tampilan saja, staf yang paham teknologi bisa mengintip harga modal melalui tab *Network / Inspect Element*.
   - *Solusi:* Menerapkan *Row Level Security* (RLS) pada tabel `riwayat_harga_modal` di Supabase dan memanfaatkan Server Actions. Kasir maupun Kepala Toko yang mencoba membaca data HPP hanya akan menerima respons kosong (`[]`), sehingga rahasia dapur pemilik terlindungi 100%.

3. **Arsitektur Multi-Tenant Cabang yang Bersih dan Aman**
   - *Tantangan:* Mencegah staf kasir atau kepala toko memanipulasi parameter URL untuk melihat atau mengubah transaksi milik cabang lain.
   - *Solusi:* Integrasi *middleware route guard* dan fungsi pembantu database `get_auth_cabang_id()` berbasis sesi login Supabase Auth. Seluruh query database otomatis dibatasi sesuai `cabang_id` pengguna yang sedang login.

---

## 7. Demo Singkat Aplikasi

> *(Bagian rekaman video demo 3–5 menit disiapkan secara mandiri oleh presenter melalui rekaman layar interaktif di URL produksi).*

---

## 8. Simpulan (Impact & Outcome)

Penerapan aplikasi POS Kasir Multi-Cabang pada **Lumbung Kopi dan Roti** memberikan transformasi nyata bagi kelangsungan operasional bisnis:

1. **Akurasi Persediaan 100%:** Masalah roti terakhir terjual ganda dan stok minus berhasil dieliminasi total melalui sistem penguncian stok otomatis.
2. **Nol Kebocoran Kas & Transparansi Shift:** Penerapan manajemen shift wajib dan rekonsiliasi kas fisik di laci kasir menciptakan akuntabilitas penuh pada setiap staf yang bertugas.
3. **Efisiensi & Kepuasan Pelanggan:** Waktu pelayanan kasir terpangkas signifikan berkat antarmuka POS yang responsif, penomoran struk otomatis, integrasi QRIS dinamis, serta opsi *self-service order* dari meja pelanggan.
4. **Keputusan Bisnis Berbasis Data bagi Owner:** Pemilik kini dapat memantau omzet, membandingkan performa 3 cabang, dan mengevaluasi margin laba bersih secara *real-time* kapan saja dan di mana saja dengan rasa aman.
