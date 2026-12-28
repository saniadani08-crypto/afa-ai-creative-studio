# AFA Tech

## Panduan deploy mandiri tanpa Lovable

**Acuan untuk Muse AI: [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md).**

Pengembangan saat ini tetap di Lovable. Target migrasi nanti adalah Cloudflare tanpa Lovable Cloud, gateway, CDN aset, atau dependensi build/runtime Lovable, dengan tampilan dan fitur sekarang dipertahankan. Panduan tersebut berisi kondisi awal, urutan migrasi, pemeriksaan sebelum deploy, serta instruksi siap salin untuk Muse AI.

Catatan ini **bukan migrasi yang sudah dijalankan**. Konfigurasi dan aplikasi saat ini tidak diubah. Bagian “Build with Lovable” di bawah menjelaskan pengembangan sekarang, bukan kebutuhan hosting mandiri nanti.

Aku mau buat web. Gak perlu history karena ada atau hasil generate masuknya ke dalam galery, library lebih baik namanya aset (koreksi kalau salah) jadi ini kaya aset yang di upload oleh pengguna. Bagian aset ada filter semua, video, image, audio.

Galeri ada filter juga video, image, favorit, urutkan dari yang terlama atau terbaru. Aku ada vps dan cloudflare. Ini kaya higsfield gitu tapi versi yang lebih sempurna.

Logo ku: (attached image — a glass/chrome triangular ribbon mark on black; it is a phone screenshot, so crop out the status bar and navigation bar and use only the logo mark.)

The attached file Aiverseart_Master_Prompt_Bahasa_Indonesia.txt is the full product spec (AIVERSEART). Where it conflicts with the message above, the message wins: there is no History page (generation results go into the Gallery), and "Library" is renamed "Aset" (Assets) — the user's uploaded files, with filters All, Video, Image, Audio. Gallery has filters Video, Image, Favorit and sorting by oldest or newest.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0ce5b002-8b53-47be-bf13-c1ca9809c66d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
