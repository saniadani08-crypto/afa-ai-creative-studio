# AFA Tech — panduan migrasi ke Cloudflare tanpa Lovable

Dokumen serah-terima untuk pemilik dan Muse AI. Dicatat pada 12 Desember 2026; periksa kembali kode dan dokumentasi resmi ketika migrasi benar-benar dilakukan.

## 1. Tujuan dan batas pekerjaan

- Sekarang web masih dikembangkan di Lovable. Jangan mengganti konfigurasi aktif hanya karena panduan ini ada.
- Nanti web berjalan di akun Cloudflare milik pemilik, tanpa Lovable Cloud, AI Gateway Lovable, layanan aset Lovable, atau paket build/runtime Lovable.
- Pertahankan tampilan, logo, halaman, bahasa, perilaku, model, pilihan durasi/resolusi/rasio, dan harga yang berlaku saat migrasi. Jangan mendesain ulang atau mereset harga.
- Migrasi hosting tidak otomatis menyelesaikan login, penyimpanan permanen, pembayaran, atau koneksi API generasi.
- Jangan deploy, mengubah DNS, menimpa layanan produksi, atau membuat sumber daya berbayar sebelum pemilik menyetujui tindakan tersebut.

## 2. Kondisi awal yang perlu diperiksa lagi

Saat catatan ini dibuat, kode menunjukkan:

| Bagian | Kondisi | Implikasi migrasi |
| --- | --- | --- |
| Framework | React 19, TanStack Start/Router, Vite 8, Tailwind CSS 4 | Pertahankan framework; targetkan Workers dengan aset statis dan SSR, bukan upload file statis saja |
| Build | `vite.config.ts` memakai `@lovable.dev/vite-tanstack-config`; paket `nitro` terpasang | Ganti pembungkus build dengan plugin resmi; jangan menjalankan dua adapter deployment sekaligus |
| Server | `src/server.ts` membungkus handler SSR dan halaman error | Port penanganan error atau pastikan perilaku penggantinya setara |
| Pelaporan error | `src/routes/__root.tsx` memanggil `src/lib/lovable-error-reporting.ts` | Lepaskan hook Lovable tanpa menghapus halaman error dan terjemahannya |
| Aset desain | `src/assets/*.asset.json`; contoh URL gambar login memakai `/__l5e/assets-v1/...` | Pointer JSON bukan file gambar; salin berkas asli dan ganti URL ke hosting milik pemilik |
| Galeri, Aset, kendali model | State React di `src/components/studio/store.tsx` | Belum permanen atau global; bukan data yang otomatis ikut tersimpan di Cloudflare |
| Login | `src/components/studio/auth-dialog.tsx` menampilkan pemberitahuan fitur belum tersambung | Bukan login aktif; perlu implementasi terpisah jika akun dibutuhkan |
| Video Generator | Tombol generasi di `src/routes/video.tsx` menampilkan pemberitahuan API belum tersambung | Nama model di UI bukan bukti provider menyediakan model tersebut |
| Kendali model | Ditampilkan di Settings tanpa pemeriksaan peran admin | Jangan anggap hosting Cloudflare membuatnya khusus admin |
| Paket | `bun.lock` dan script `dev`, `build`, `preview`, `test` | Gunakan Bun dan lockfile; periksa versi yang kompatibel sebelum menambah adapter |

`roadmap.md` masih memuat rencana lama yang menyebut Lovable Cloud. Untuk **target migrasi mandiri**, acuan hosting adalah dokumen ini; rencana lama bukan kewajiban memasang Lovable Cloud.

## 3. Susunan layanan yang dituju

```text
Browser
  └─ Cloudflare Workers + Static Assets
       ├─ TanStack Start: halaman, SSR, endpoint server
       ├─ D1: data permanen, bila tahap ini disetujui
       ├─ R2: file upload/hasil dan aset desain
       └─ Provider langsung: login, AI, pembayaran sesuai kebutuhan
```

Workers + Static Assets adalah target hosting. D1 dan R2 untuk data pengguna merupakan rekomendasi tahap lanjutan, bukan layanan yang sudah dibuat. TanStack tetap menangani navigasi; jangan menggantinya dengan React Router atau menambahkan fallback SPA yang menutupi error SSR.

## 4. Urutan pekerjaan Muse AI

### A. Amankan versi yang disukai

1. Kerjakan migrasi di salinan repository atau branch khusus di lingkungan mandiri, bukan langsung mengganti preview Lovable.
2. Catat commit awal dan ambil screenshot desktop/mobile halaman utama, Video Generator, Settings, Galeri, Aset, serta dialog login.
3. Instal paket yang terkunci dengan `bun install --frozen-lockfile`. Jalankan tes awal dengan `bun run test --maxWorkers=2`.
4. Inventarisasi semua dependensi Lovable, koneksi eksternal, URL media, dan variabel konfigurasi. Jangan mencetak nilai secret.
5. Jika kode berubah sejak catatan ini dibuat, sesuaikan inventarisasi sebelum melakukan penggantian.

### B. Ganti build, bukan halaman

1. Ikuti panduan resmi Cloudflare untuk TanStack Start yang tercantum di bagian sumber.
2. Di salinan mandiri, lepas `@lovable.dev/vite-tanstack-config`. Lepas `nitro` setelah memastikan tidak ada pemakaian lain yang diperlukan.
3. Tambahkan `@cloudflare/vite-plugin` dan `wrangler` dengan Bun. Pilih versi yang mendukung Vite dan TanStack yang terpasang; jangan upgrade semua paket tanpa alasan.
4. Ganti konfigurasi dengan `defineConfig` dari Vite serta plugin Cloudflare, TanStack Start, React, Tailwind, dan alias TypeScript yang dibutuhkan proyek.
5. Pertahankan alias `@/`, styling, pemisahan kode, dan konfigurasi router. Jangan menggandakan plugin yang sebelumnya disediakan pembungkus Lovable.
6. Buat konfigurasi Wrangler sesuai panduan resmi. Tetapkan nama Worker milik pemilik dan tanggal kompatibilitas saat migrasi; nilai contoh di dokumentasi bukan konfigurasi produksi.
7. Putuskan entrypoint secara konsisten: port `src/server.ts` jika wrapper error dipertahankan, lalu arahkan Wrangler ke entry tersebut; atau gunakan entrypoint resmi TanStack setelah perilaku error diverifikasi setara.
8. Sesuaikan script build, preview, deploy, dan pembuatan tipe binding. Jangan menyunting file router atau tipe yang dihasilkan otomatis.

Panduan Cloudflare memakai plugin Cloudflare untuk lingkungan `ssr`. Jangan menyalin konfigurasi minimal dokumentasi lalu kehilangan Tailwind, alias, atau wrapper error proyek ini. Jangan menambah kompresi response manual.

### C. Lepaskan ketergantungan layanan Lovable

1. Ganti pelaporan error Lovable dengan pencatatan error independen, misalnya log Workers. Pertahankan layar error yang bisa dibaca pengguna.
2. Inventarisasi setiap `.asset.json` yang dipakai, bukan hanya gambar login. Unduh/salin berkas asli selagi masih bisa diakses, cek jenis/ukuran dan tampilannya, lalu simpan di R2 milik pemilik atau aset statis sesuai kebutuhan.
3. Ganti referensi `/__l5e/` dan URL layanan aset Lovable; jangan hanya mengubah nama pointer. Aset yang belum berhasil disalin adalah blocker migrasi.
4. Audit paket, impor, script injeksi, secret, endpoint, dan hasil build. Jika kelak ada AI Gateway, konektor, atau Lovable Cloud, inventarisasi dan ganti masing-masing dengan layanan mandiri sebelum menyebut hasilnya “tanpa Lovable”.
5. Setelah keluar dari pengembangan Lovable, sesuaikan instruksi agen di `AGENTS.md` pada salinan mandiri agar tidak mewajibkan gateway/konektor Lovable. Jangan menghapus blok yang dikelola platform di proyek yang masih aktif di Lovable.

### D. Jika fitur akun dan data permanen ikut diselesaikan

Pisahkan pekerjaan ini dari migrasi hosting, dan minta persetujuan pemilik untuk cakupannya:

- Login nyata dan sesi aman; bila memakai Google, siapkan kredensial serta callback untuk domain staging/produksi.
- Peran admin ditetapkan di server oleh pemilik, tidak melalui tombol atau data yang bisa diubah pengguna biasa.
- Pindahkan kendali model ke halaman admin, simpan pengaturan global di D1, dan verifikasi izin pada setiap endpoint perubahan. Menyembunyikan menu saja tidak cukup.
- User biasa hanya menerima status: model OFF bertuliskan Maintenance dan tidak bisa dipilih; opsi durasi/resolusi OFF bertitik merah dan tidak bisa dipilih. Server generasi juga harus menolak pilihan OFF.
- Simpan metadata galeri/aset per pengguna di D1 dan berkasnya di R2 privat. Verifikasi kepemilikan saat membaca, mengunduh, atau menghapus.
- Ganti penyimpanan pada lapisan store/akses data; pertahankan halaman dan pusat konfigurasi model di `src/lib/studio.ts`.
- API AI dipanggil dari server langsung ke provider yang benar-benar mendukung model yang dipilih. Kunci privat dan kredensial pembayaran tidak boleh masuk kode browser atau repository.
- Bila proses generasi harus berlanjut setelah tab ditutup, gunakan proses tahan lama yang sesuai, bukan timer browser atau pekerjaan lepas setelah response.

Hosting saja boleh diuji di staging dengan keterbatasan sekarang, tetapi jangan meluncurkannya sebagai layanan multi-user dengan kendali admin dan penyimpanan permanen yang diklaim sudah aktif.

### E. Verifikasi sebelum meminta izin deploy

- Build dan seluruh tes lolos. Tambahkan tes untuk aturan izin/data baru jika tahap D dikerjakan.
- Preview produksi lokal berjalan di runtime Workers, bukan hanya Vite dev.
- Halaman `/`, `/video`, dan `/settings` bisa dibuka langsung dan direfresh tanpa 404/500.
- Cocokkan screenshot dengan versi awal; uji desktop/mobile dan kelima bahasa, termasuk arah kanan-ke-kiri bahasa Arab.
- Semua gambar, logo, font, dan layar error tetap tampil; tidak ada error console atau request gagal yang belum dijelaskan.
- UI tetap mengenali model dan pilihan terbaru; jangan menimpa daftar atau harga dari kode dengan nilai lama dalam catatan.
- Browser dan Worker tidak mengirim request ke Lovable untuk menjalankan aplikasi atau mengambil media.
- Audit hasil build: tidak ada modul runtime/build Lovable atau secret privat dalam bundle. Kemunculan kata “Lovable” dalam catatan sejarah tidak sama dengan ketergantungan runtime.
- Jika akun/data diterapkan: user biasa tidak bisa mengubah kendali lewat URL/API, data user lain tidak bisa diakses, pengaturan bertahan setelah refresh dan berlaku lintas akun/perangkat.
- Berikan laporan perubahan, tes, biaya/sumber daya yang diperlukan, dan blocker kepada pemilik. Jangan menyebut deploy berhasil sebelum URL tujuan benar-benar diuji.

### F. Deploy hanya setelah disetujui

Setelah konfigurasi mandiri selesai dan pemilik mengizinkan, alur perintah dasarnya:

```sh
bunx wrangler login
bun run build
bun run preview
# Jalankan pemeriksaan lokal, lalu hentikan preview sebelum melanjutkan.
bunx wrangler deploy
```

Gunakan script proyek yang sudah disesuaikan jika script deploy juga menjalankan build. Jangan menjalankan `wrangler deploy` pada konfigurasi Lovable sekarang dengan asumsi semuanya otomatis mandiri. Auto-configuration Wrangler dapat membantu, tetapi perubahan yang dihasilkannya harus ditinjau sebelum publikasi.

Uji URL `workers.dev` dahulu, kemudian hubungkan domain milik pemilik setelah mendapat izin. Siapkan secret melalui Cloudflare, bukan Lovable. Catat versi deployment untuk rollback; perubahan D1/R2 membutuhkan strategi pemulihan tersendiri, bukan sekadar rollback kode.

## 5. Instruksi siap salin untuk Muse AI

```text
Saya ingin memigrasikan AFA Tech dari pengembangan Lovable ke Cloudflare
Workers + Static Assets, tanpa layanan atau dependensi build/runtime Lovable.

Baca DEPLOY-CLOUDFLARE.md, README.md, AGENTS.md, package.json, vite.config.ts,
src/server.ts, src/router.tsx, serta kode terbaru sebelum mengubah apa pun.
Dokumen adalah acuan, bukan bukti migrasi sudah selesai.

Pertahankan tampilan dan fitur yang sekarang saya sukai. Jangan mendesain
ulang, mengganti router, mengubah harga/model, atau menambah Lovable Cloud.
Kerjakan di salinan/branch khusus. Gunakan Bun dan lockfile yang tersedia.

Audit lalu ganti pembungkus build Lovable dengan konfigurasi resmi
TanStack Start dan Cloudflare Vite Plugin. Port error handling dan semua
aset yang memakai pointer/URL Lovable ke hosting milik saya. Jangan hanya
menghapus pelaporan error atau menganggap pointer JSON adalah gambar.

Pisahkan migrasi hosting dari implementasi login, admin, data permanen,
AI dan pembayaran. Laporkan keterbatasan yang masih ada. Jika tahap fitur
tersebut diperlukan, minta persetujuan cakupannya dan verifikasi izin di server.

Jalankan tes, build, preview Workers, pemeriksaan halaman langsung/refresh,
mobile, bahasa Arab, aset, dan request jaringan. Laporkan hasil serta blocker.
Jangan deploy, mengubah DNS, atau membuat layanan berbayar tanpa izin saya.
Setelah saya menyetujui, deploy ke staging workers.dev, uji, lalu minta izin
sebelum menghubungkan domain produksi. Berikan langkah rollback.
```

## 6. Sumber resmi

Untuk fitur impor tautan YouTube/TikTok pada Genjutsu dan Motion Control, baca juga [VPS-VIDEO-IMPORT.md](./VPS-VIDEO-IMPORT.md). Pengunduhan akan dikerjakan VPS pemilik; kontrak endpoint sudah disiapkan, tetapi sambungan dan pengunduh nyata belum tersedia.

- [TanStack Start di Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/) — konfigurasi plugin, Wrangler, entrypoint, binding, preview, dan deployment.
- [Konfigurasi otomatis proyek yang sudah ada](https://developers.cloudflare.com/workers/framework-guides/automatic-configuration/) — bantuan Wrangler, bukan jaminan penghapusan dependensi Lovable.
- [Migrasi adapter Nitro ke Cloudflare Vite Plugin](https://developers.cloudflare.com/workers/static-assets/migration-guides/vercel-to-workers/tanstack-start/) — referensi pergantian adapter; proyek ini bukan proyek Vercel, jadi jangan menyalin langkah khusus Vercel yang tidak relevan.

Jika dokumentasi resmi berubah, ikuti API yang kompatibel dengan versi proyek dan catat penyesuaiannya tanpa mengubah desain yang sudah disetujui.

## 7. Akun, panel admin, dan affiliate di studio.afatech.sbs

Bagian ini adalah syarat dari pemilik untuk server (VPS/Cloudflare). Tampilan sudah siap; yang belum ada adalah login asli dan penyimpanan.

- Alamat produksi: `https://studio.afatech.sbs`. Daftarkan alamat ini (dan alamat staging) sebagai asal dan callback di kredensial Google yang dipakai untuk login.
- Admin hanya satu: akun Google dengan email terverifikasi `afatechsupport@gmail.com` (konstanta `ADMIN_EMAIL` di `src/lib/studio.ts`). Server menentukan admin dari email pada sesi yang sudah diverifikasi, bukan dari data yang dikirim browser.
- Tampilan membaca akun dari `user` di `src/components/studio/store.tsx` (`StudioProvider initialUser`). Setelah login tersambung, isi nilai itu dari sesi server dan sambungkan `signOut` ke penghapusan sesi; halaman Settings dan `/admin` tidak perlu diubah.
- `/admin` hanya menyembunyikan kendali di tampilan. Status maintenance (model, resolusi, durasi, Genjutsu, Motion Control) harus disimpan global di server, dan setiap permintaan yang mengubahnya harus memeriksa ulang bahwa pemanggilnya admin. Permintaan generate juga harus menolak model/alat yang sedang maintenance.
- Affiliate: komisi hanya dari top up pertama yang berhasil dari tiap orang yang diundang. Catat pengundang saat pendaftaran lewat `?ref=`, dan beri komisi sekali saja per akun undangan (tahan terhadap notifikasi pembayaran yang terkirim ganda); top up berikutnya tidak menghasilkan komisi.
