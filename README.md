# KantinKita - Food Preorder Website

Website Food Preorder Kantin Kampus **KantinKita** yang diimplementasikan secara komprehensif berdasarkan desain dari **Google Stitch** (Project ID: `17289725901615983925`).

## Tech Stack

- **React.js (React 18)**
- **Tailwind CSS v3** (Desain Token, Warna Material 3, Typography & Spacing dari Stitch)
- **React Router DOM v6** (Multi-page routing untuk Customer & Seller)
- **Lucide React** (Modern clean icons)
- **Vite** (Fast build tool & dev server)

---

## Daftar Halaman & Routing

### Customer Website
| No | Nama Screen | Screen ID Stitch | Route |
|---|---|---|---|
| 1 | Beranda KantinKita | `d75e197eced746eaa1811ffc93961bb5` | `/` |
| 2 | Katalog Menu KantinKita | `05f2b8d7670a46abbce21644075d0953` | `/menu` |
| 3 | Detail Menu Makanan KantinKita | `7ce31e3c40b94b038fd73660993e0a4a` | `/menu/:id` |
| 4 | Keranjang Belanja KantinKita | `e5214dc9eca549e28bd40bf0325d7086` | `/cart` |
| 5 | Riwayat Pesanan KantinKita | `c415de771c3943eaa5aee5946e3b26ef` | `/orders` |
| 6 | Checkout Pesanan KantinKita | `cc68d6923b1d488bad3fa9e53834fa83` | `/checkout` |
| 7 | Login Pelanggan KantinKita | `39636ac747684e5fb7a430139fe6f1bb` | `/login` |
| 8 | Registrasi Pelanggan KantinKita | `2772c272247c4ca9a9c42a488dba03d2` | `/register` |

### Seller Dashboard (Mitra Kantin)
| No | Nama Screen | Screen ID Stitch | Route |
|---|---|---|---|
| 9 | Dashboard Penjual KantinKita | `98af5c49adfd4ed4b59f1b23fd53b111` | `/seller/dashboard` |
| 10 | Kelola Menu KantinKita | `17ea2fede7934085b99a9513009c476a` | `/seller/menu` |
| 11 | Tambah Menu KantinKita | `6a85534a7c364db490e994e4782b5399` | `/seller/menu/add` |
| 12 | Edit Menu KantinKita | `262fa6a20bf94f62917e601b33d085f8` | `/seller/menu/:id/edit` |
| 13 | Kelola Pesanan KantinKita | `4b96d95a0487425e9b7af69ed59ad850` | `/seller/orders` |
| 14 | Detail Pesanan KantinKita | `29a4526853a84b09b04127795a28381f` | `/seller/orders/:id` |

---

## Fitur Utama

- **Customer Website**:
  - Hero banner promosi kantin dengan value proposition bebas antre
  - Pencarian menu interaktif & filter kategori
  - Detail hidangan lengkap dengan kustomisasi (Level Pedas, Pilihan Nasi, Topping)
  - Keranjang belanja dinamis dengan pemilihan estimasi jam pickup
  - Checkout dengan opsi metode pembayaran QRIS Kampus & Tunai di Kasir
  - Riwayat pesanan real-time dilengkapi modal Tiket QR untuk ditunjukkan di counter
  - Autentikasi Login & Registrasi mahasiswa

- **Seller Dashboard (Warung Bu Siti)**:
  - Ringkasan statistik harian (Total pesanan, omset pendapatan, pesanan siap pickup)
  - Toggle buka / tutup toko
  - Kelola ketersediaan menu (Tersedia / Habis)
  - Tambah menu baru dengan pemilihan foto galeri
  - Edit menu hidangan yang sudah ada
  - Alur pengelolaan pesanan real-time (Diterima -> Dimasak -> Siap Ambil -> Selesai)
  - Cetak tiket struk pesanan untuk dapur

---

## Cara Menjalankan Project

1. Pastikan Node.js sudah terinstal.
2. Jalankan perintah instalasi (jika belum):
   ```bash
   npm install
   ```
3. Jalankan development server:
   ```bash
   npm run dev
   ```
4. Buka browser pada URL yang ditampilkan (default: `http://localhost:5173`).
5. Untuk build produksi:
   ```bash
   npm run build
   ```
