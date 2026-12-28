# Sambungan pengunduh video referensi ke VPS

Antarmuka Genjutsu dan Motion Control sudah menyediakan tautan YouTube/TikTok dan tombol **Impor video**. Belum ada pengunduh yang dijalankan atau endpoint VPS yang diisi. Tanpa konfigurasi, tombol memberi pesan bahwa VPS belum terhubung, bukan hasil video palsu.

## Kontrak

Set `VITE_VIDEO_IMPORT_ENDPOINT` ke endpoint publik HTTPS atau path proxy same-origin, misalnya `/api/reference-video/import`, kemudian rebuild. Ini bukan secret. Jangan masukkan API key VPS ke variabel `VITE_*`. Path ini **belum dibuat** oleh aplikasi; sediakan di hosting/proxy saat penyambungan.

Browser mengirim POST JSON:

```json
{ "url": "https://www.youtube.com/watch?v=abcdefghijk", "maxDurationSeconds": 30 }
```

Respons sukses HTTP 200:

```json
{ "url": "https://media.example.com/reference.mp4", "name": "Video referensi.mp4", "duration": 25.5, "size": 1234567 }
```

Angka dan domain di atas hanya contoh kontrak. `duration` dalam detik, `size` dalam byte. URL harus menuju file video HTTPS yang bisa diputar browser, bukan halaman YouTube/TikTok. File maksimal 50 MB. Durasi tepat 30,00 detik diterima, lebih dari itu ditolak tanpa dibulatkan. Gunakan HTTP 422 khusus durasi terlalu panjang; kegagalan lain memakai status 4xx/5xx lainnya. Aplikasi memeriksa metadata respons lalu membaca durasi dan dimensi media sebenarnya sebelum memasangnya sebagai referensi. Referensi lama tetap utuh jika impor gagal.

## Kewajiban VPS saat dihubungkan

- Terapkan autentikasi dan izin pengguna pada endpoint/proxy; jangan membuka pengunduh anonim tanpa perlindungan. Cookie same-origin dapat dipakai oleh proxy setelah login aplikasi tersedia. Kunci privat VPS hanya disimpan di sisi server.
- Validasi URL dan host lagi di VPS. Hanya YouTube/TikTok yang diizinkan; blok alamat lokal/private, port tak diizinkan, dan redirect ke tujuan lain untuk mencegah SSRF. Jangan menyisipkan tautan pengguna ke perintah shell.
- Batasi durasi 30 detik dan ukuran 50 MB di VPS sebelum mengirim hasil; batasi waktu proses dan bersihkan file sementara. Jangan percaya `maxDurationSeconds` dari browser sebagai kebijakan server.
- Hormati hak penggunaan, aturan platform, dan video privat/terbatas. Laporkan kegagalan, jangan mengklaim setiap tautan bisa diunduh.
- Sediakan HTTPS, MIME video yang benar, dukungan Range untuk pemutar, dan CORS untuk origin aplikasi jika endpoint/media berbeda domain. File harus tetap tersedia selama dipakai sebagai referensi; gunakan URL bertanda tangan bila diperlukan.
- Kontrak sekarang satu request sampai hasil, tanpa polling. Bila proses VPS perlu antrean lama, buat job persisten di VPS dan sambungkan status job sebelum mengubah UI, bukan timer tab browser.

## Verifikasi setelah penyambungan

Uji tautan YouTube dan TikTok nyata pada kedua tool, video tepat 30 detik, video 30,01 detik, tautan privat/rusak, ukuran terlalu besar, pembatalan, dan kegagalan jaringan. Pastikan pemutar bisa play serta hapus/ganti referensi bekerja. Tes antarmuka dengan respons tiruan bukan bukti unduhan VPS nyata berhasil.

Catatan ini tidak mengubah konfigurasi Lovable aktif dan tidak menjalankan migrasi atau deploy. Saat migrasi Cloudflare, ikuti juga DEPLOY-CLOUDFLARE.md.