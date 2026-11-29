# Diariku — Celestial × Modern

Diariku adalah aplikasi diary pribadi berbasis HTML, CSS, dan JavaScript.

## Menjalankan
1. Ekstrak folder `diary-web`.
2. Buka `index.html` di browser modern.
3. Login menggunakan kredensial yang telah dikonfigurasi di `js/app.js`.

## Pembaruan dashboard
- Beranda Celestial × Modern menjadi tampilan utama setelah login.
- Dashboard menampilkan catatan terbaru, tag populer, dan pintasan fitur.
- Sidebar menyediakan navigasi ke Beranda, Semua Catatan, Favorit, dan Jejak Menulis.
- Tombol tema di dashboard mengubah tema aplikasi.
- Kartu catatan terbaru, tag populer, pencarian, Command Palette, Focus Mode, dan tombol catatan baru terhubung ke fitur aplikasi.
- Halaman login dan animasi partikel login dipertahankan.

## Data
Catatan dan pengaturan tetap menggunakan mekanisme penyimpanan lokal yang sudah ada pada `js/storage.js`. File tersebut tidak diubah dalam pembaruan UI ini. Ekspor backup tetap tersedia dari Pengaturan.

## Struktur
- `index.html` — halaman login, dashboard, editor, statistik, dan modal.
- `css/styles.css` — gaya halaman dan dashboard.
- `js/app.js` — interaksi aplikasi.
- `js/storage.js` — penyimpanan lokal.
- `assets/crescent-emblem.png` — emblem bulan sabit.


## Pembaruan Celestial All Views
- Halaman Semua Catatan dan Favorit memakai header koleksi, latar celestial, panel kaca, dan tipografi yang selaras dengan Beranda.
- Halaman Jejak Menulis memakai header kronik, kartu statistik, dan panel topik dengan palet warna yang sama.
- Sidebar dan navigasi dipertahankan konsisten di seluruh halaman setelah login.
- Login, struktur penyimpanan lokal, dan data catatan tidak diubah.
- Latar visual tambahan tersedia di `assets/celestial-archive-bg.webp`.

## Writing Experience & Interactive Memories
- Editor menggunakan `contenteditable` dengan toolbar Bold, Italic, Underline, Heading, daftar berpoin/bernomor, kutipan, pemisah bab, dan sisip gambar.
- Format tulisan disimpan sebagai `bodyHTML`, sementara `body` tetap menyimpan teks biasa untuk kompatibilitas pencarian, preview, dan statistik catatan lama.
- Gambar otomatis dikonversi ke WebP, dibatasi maksimal 1100 px pada sisi terpanjang dan maksimal 2 gambar per catatan agar penyimpanan lokal tidak cepat penuh.
- Memory Constellation menggambar peta bintang secara statis saat halaman dibuka; tidak menjalankan animasi frame terus-menerus.
- Time Capsule menyimpan surat dan tanggal buka di pengaturan lokal. Surat tidak dienkripsi; fitur ini adalah pengingat pribadi, bukan brankas keamanan.
- Backup JSON kini mencakup catatan dan pengaturan Time Capsule.

## Optimasi performa
- Background arsip PNG 2,1 MB diganti WebP sekitar 72 KB.
- Daftar catatan merender 80 kartu pertama dan menyediakan tombol untuk memuat batch berikutnya.
- Canvas Memory Constellation memakai DPR maksimal 1,25 dan hanya digambar saat halaman dibuka/diubah ukurannya.
- Tidak ada loop animasi baru pada halaman diary; animasi partikel login yang sudah ada tetap terpisah.
- Penyimpanan lokal tetap memakai mekanisme versi sebelumnya agar catatan lama tidak perlu dimigrasikan pada pembaruan ini.


## Typography & Image Layout (Pembaruan Editor)
- Pilihan font diary offline: Georgia, Palatino, Garamond, Book Antiqua, Times New Roman, dan Typewriter/Courier New.
- Font yang dipilih saat ada teks tersorot diterapkan hanya pada teks tersebut. Jika tidak ada teks tersorot, font menjadi font dasar seluruh isi catatan.
- Gambar dapat diatur lebarnya (20–100%), diposisikan di kiri/tengah/kanan, dan dihapus melalui panel kontrol yang muncul saat gambar dipilih.
- Gambar dapat diseret ke posisi lain di area editor pada browser desktop. Untuk layar sentuh, gunakan kontrol posisi kiri/tengah/kanan.
- Opsi aliran teks membuat paragraf mengalir di samping gambar ketika gambar diletakkan di kiri atau kanan.
- Gambar tetap dikompres ke WebP dan dibatasi maksimal dua per catatan demi membatasi penggunaan penyimpanan.
- Pilihan font pada toolbar tidak menambah unduhan webfont; pilihan tersebut memakai keluarga font sistem dan fallback. Font antarmuka umum yang sudah ada tetap mengikuti stylesheet awal.

## Revisi editor (29 November 2026)
- Pemindahan gambar di area menulis menggunakan Pointer Events, sehingga mendukung mouse, stylus, dan sentuhan layar pada perangkat mobile. Sentuh/klik gambar, tahan, lalu geser ke lokasi baru di dalam editor.
- Tombol daftar berpoin dan daftar bernomor digabung menjadi satu pemilih `Daftar`; pilih `• Poin` atau `1. Nomor` untuk menerapkan jenis daftar.
