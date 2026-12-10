# GaleriUndangan

Website katalog, price list, pratinjau sample interaktif, dan formulir pemesanan / request custom undangan online. Siap di-host secara gratis & cepat di **Vercel**.

## Fitur Utama

- **Price List Terjangkau**: 4 pilihan paket mulai dari **Rp 59.000** (Paket Hemat, Populer, Eksklusif, dan Custom Full) + daftar add-on opsional.
- **Katalog & Live Sample Interaktif**: 16 tema undangan (Pernikahan, Khitanan, Ulang Tahun, Aqiqah & Syukuran) lengkap dengan filter kategori dan modal preview interaktif (tampilan HP/Desktop, tombol *Buka Undangan*, countdown live, amplop digital + salin rekening, serta demo RSVP & ucapan).
- **Form Request Custom Undangan**: Pelanggan dapat mengisi jenis acara, paket, referensi tema, estimasi budget, tanggal acara, dan catatan custom lalu mengirim ringkasan terstruktur langsung ke WhatsApp Anda atau menyalin ke clipboard.
- **Siap Deploy di Vercel**: Sudah dilengkapi `vercel.json` (clean URLs, security headers, cache headers) tanpa proses build yang rumit.

## Struktur Project

```text
GaleriUndangan/
├── index.html          # Halaman utama website
├── css/
│   └── styles.css      # Styling responsif & modal preview
├── js/
│   ├── config.js       # Konfigurasi nama toko, nomor WhatsApp, IG, jam operasional
│   ├── samples-data.js # Data katalog & isi live sample undangan
│   └── main.js         # Logika filter, preview interaktif, FAQ, dan form WhatsApp
├── package.json        # Script preview lokal (`npm run dev`)
├── vercel.json         # Konfigurasi hosting Vercel
└── .gitignore
```

## 1. Pengaturan Wajib Sebelum Publish

Buka file `js/config.js` dan ubah data kontak dengan milik Anda:

```js
window.STORE_CONFIG = {
  brandName: "GaleriUndangan",
  tagline: "Undangan Digital Elegan & Terjangkau",
  whatsappNumber: "6281393132413", // Ganti dengan nomor WA Anda (format 62...)
  instagramHandle: "@galeriundangan.id",
  email: "halo@galeriundangan.id",
  city: "Indonesia",
  workingHours: "Senin – Minggu, 09.00 – 21.00 WIB"
};
```

## 2. Cara Menjalankan Secara Lokal

Anda bisa langsung membuka `index.html` di browser, atau jalankan local server agar path `/css/styles.css` dan `/js/...` terbaca sama persis seperti di Vercel:

```bash
cd ~/Work/GaleriUndangan
npm run dev
```

Lalu buka `http://localhost:3000`.

## 3. Cara Deploy ke Vercel

### Opsi A: Menggunakan Vercel CLI (Paling Cepat)

```bash
cd ~/Work/GaleriUndangan
npx vercel
```

Untuk langsung publish ke production URL:

```bash
npx vercel --prod
```

Saat ditanya oleh Vercel CLI:
- **Set up and deploy?** → `Y`
- **In which directory is your code located?** → `./`
- **Want to modify these settings?** (Build Command / Output Directory) → `N` (karena ini static site siap saji).

### Opsi B: Menggunakan GitHub + Vercel Dashboard

1. Push folder `GaleriUndangan` ke repository GitHub Anda.
2. Buka [vercel.com/new](https://vercel.com/new), pilih repository tersebut.
3. Framework Preset: **Other** (biarkan Build Command kosong dan Output Directory default `./`), lalu klik **Deploy**.
