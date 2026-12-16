# Nafasya Store

Ecommerce demo: Rak Sepatu (TKR), Mesin Rumput (TITL), Kaos Desain Kreatif (DKV).
Katalog + filter kategori + pencarian, detail produk, keranjang (tersimpan di browser),
checkout WhatsApp, pilihan pembayaran (Transfer Bank, E-Wallet, QRIS, COD), admin tanpa auth.

Stack: Next.js 15.5.9 (App Router) + React 19.2.0, CSS biasa, tanpa database.
Data demo: seed di `app/page.js` + `localStorage` browser
(`nafasya` = produk & nomor WA, `nafasya-cart` = keranjang).

## Jalankan lokal

Butuh Node.js 18.18+ (disarankan 20/22).

```bash
npm install
npm run dev        # http://localhost:3000
```

Cek build produksi:

```bash
npm run build && npm start
```

Halaman:

- `/`: katalog
- `/#keranjang`: keranjang & checkout
- `/#admin`: admin (tanpa login, perubahan tersimpan di browser yang dipakai)

## Deploy ke Vercel

1. Push folder ini ke repo GitHub (mis. `saifulohyr/nafasya-store`).
2. Di Vercel: **Add New → Project → Import** repo tersebut.
3. Framework terdeteksi otomatis sebagai **Next.js**. Build `next build`, tanpa environment variable.
4. Klik **Deploy**. Kalau repo sudah terhubung ke Vercel, cukup push ke `main`.

## Struktur

```
app/layout.js         metadata, bahasa id
app/page.js           seluruh UI & logika toko
app/globals.css       desain (flat ungu-pink, tanpa gradien)
app/icon.svg          favicon
public/images/products/  foto produk (WebP 1200/600 px)
public/fonts/         Plus Jakarta Sans (OFL)
CREDITS.md            sumber & lisensi foto/font
```

## Ganti data

Lewat `/#admin`: nomor WA, nama, kategori, harga, stok, label, foto, deskripsi,
tambah/hapus barang, dan **Reset Demo**. Perubahan hanya tersimpan di browser itu
(sama seperti versi sebelumnya). Untuk mengubah data bawaan semua pengunjung,
edit array `seed` dan `DEFAULT_WA` di `app/page.js`.
