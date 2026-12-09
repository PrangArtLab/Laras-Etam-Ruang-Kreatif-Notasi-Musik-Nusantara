# Laras Etam — Ruang Kreatif Notasi Musik Nusantara

Aplikasi web komposisi, penyuntingan, pemutaran audio, dan penerbitan partitur **Notasi Kepatihan Jawa** dan **Not Angka** yang mengikuti **Petunjuk Teknis Font Kridhamardawa**.

## Fitur Utama

- **Input Notasi Kepatihan & Not Angka**: Dukungan input cepat berbasis posisi tombol fisik (`event.code`), sekuens `8→7` / `9→7`, simbol kolotomik (`N`, `P`, `=`, `-`, `G`, `S0`, `S9`, `SG`, `SJ`), plèsèdan CSS superskrip (`1–7`), tanda harga (`J`, `K`, `L`), kempyung/gembyung (`/`), 28 simbol kendhang, lirik cakepan vokal, posisi jari rebab, serta 4 lapisan polifoni (`Lapisan 1–4`).
- **Tata Letak & Validasi Partitur**: Mode Halaman, Kontinu, Panorama, dan Ekstrak Per Instrumen, pemisah baris/halaman, kompresi istirahat panjang otomatis, riwayat perintah 200 langkah (`Undo`/`Redo` & lompat riwayat), serta validasi laras Sléndro/Pélog real-time.
- **Audio Gamelan & Mixer 8-Kanal**: Penjadwal Web Audio (`25 ms / 100 ms` lookahead), peredam bilah & fade suwuk `200 ms`, kompresor/limiter `-1 dBFS`, reverb konvolusi pendopo, tabel penyetelan `cent` per laras/pathet, serta unggah sampel audio kustom.
- **Ekspor Lengkap**: Cetak / PDF (`@page margin 15mm`), PNG per halaman, TXT Kridhamardawa & Unicode, JSON partitur, MIDI (opsional), dan WAV 16-bit PCM (`44,1 kHz` / `48 kHz`) via `OfflineAudioContext`.
- **Akun Cloud Firestore & Mode Tamu**: Masuk dengan Google atau Email/Kata Sandi (wajib verifikasi email), sinkronisasi otomatis dengan deteksi konflik tab/perangkat, pemecahan chunk `>700 KB`, ekspor data pribadi JSON & hapus akun permanen sesuai prinsip UU No. 27 Tahun 2022.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka peramban di `http://localhost:3000`.

## Memasang Font Resmi Kridhamardawa (`.ttf`)

Berkas `.ttf` resmi **Kridhamardawa** tidak dibundel dalam repositori publik. Untuk merender glif asli di kanvas:

1. Buka menu **Pengaturan** di aplikasi.
2. Unggah berkas `Kridhamardawa-Regular.ttf` dan/atau `Kridhamardawa-Bold.ttf` asli (hindari berkas metadata macOS `._*` atau hasil konversi `.woff`).
3. Berkas disimpan secara permanen di `IndexedDB` peramban Anda dan dapat diverifikasi melalui **Tentang & Privasi → Uji Karakter Font**.

## Pengaturan Firebase & Deploy ke GitHub Pages

1. Konfigurasi klien disimpan pada `/firebase-applet-config.json`.
2. Pastikan metode masuk **Google** dan **Email/Password** diaktifkan pada **Firebase Console → Authentication → Sign-in method**.
3. Jika Anda men-deploy ke **GitHub Pages** (`https://<username>.github.io/<repo>/`), tambahkan domain `<username>.github.io` pada **Firebase Console → Authentication → Settings → Authorized domains** agar login Google berfungsi.
4. Di repositori GitHub, aktifkan **Settings → Actions → General → Workflow permissions: Read and write permissions**, lalu pada **Settings → Pages** pilih branch `gh-pages` (`/(root)`). Workflow `.github/workflows/deploy.yml` akan otomatis menguji, membangun bundel produksi & offline, lalu memublikasikannya setiap push ke `main`/`master`.
5. Tinjau ulang `/firestore.rules` dan jalankan `npm run lint:rules` untuk memastikan validasi keamanan Firestore terjaga.

## Credit Wajib Font Kridhamardawa

> Simbol notasi kepatihan dalam aplikasi ini menggunakan font Kridhamardawa versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Tata letak tombol dan nama simbol mengacu pada Petunjuk Teknis Font Kridhamardawa.

