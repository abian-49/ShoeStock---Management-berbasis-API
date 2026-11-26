# TSC Shoes Stock API

REST API untuk mengelola stok sepatu, dibuat sebagai **Final Project Study Club Backend Basic**.

**Dibuat oleh:** Bekti Abiantoro

## Deskripsi

Aplikasi backend untuk toko sepatu yang mencatat data sepatu, stok, dan riwayat keluar-masuknya stok. Data disimpan di **MongoDB**, dan seluruh fitur diakses lewat **HTTP request** (diuji memakai Postman).

Fitur utama:

- **CRUD sepatu**: tambah, lihat, ubah, dan hapus data sepatu.
- **ID sepatu otomatis** dengan awalan sesuai merek (contoh: `NE1234` untuk Nike, `NB5678` untuk New Balance).
- **Pencarian, filter, pengurutan, dan pagination** lewat query parameter.
- **Stok masuk dan stok keluar**, dengan penolakan otomatis jika stok tidak mencukupi.
- **Riwayat transaksi** untuk semua sepatu maupun per sepatu.
- **Error handling** dengan HTTP status code yang sesuai.

Merek yang didukung dan awalan ID-nya:

| Merek | Awalan ID | Merek | Awalan ID |
|---|---|---|---|
| Nike | NE | On Cloud | ON |
| Adidas | AS | New Balance | NB |
| Puma | PA | Vans | VA |
| ASICS | AC | Converse | CO |

## Teknologi dan Dependencies

| Paket | Fungsi |
|---|---|
| Node.js (>= 18) | Runtime JavaScript |
| express | Framework server, routing, dan middleware |
| mongoose | Penghubung ke MongoDB (skema dan model data) |
| dotenv | Membaca pengaturan dari file `.env` |
| nodemon (dev) | Menjalankan ulang server otomatis saat kode berubah |

Database: **MongoDB** (lokal).

## Struktur Folder

```
tsc-shoes-stock-api/
├── config/
│   ├── brands.js              # daftar merek dan awalan ID
│   └── database.js            # koneksi ke MongoDB
├── controllers/               # mengurus request dan response HTTP
│   ├── shoeController.js
│   └── transactionController.js
├── middlewares/
│   └── errorHandler.js        # penanganan error terpusat dan 404
├── models/                    # skema data MongoDB
│   ├── Shoe.js
│   └── Transaction.js
├── routes/                    # definisi endpoint
│   ├── shoeRoutes.js
│   └── transactionRoutes.js
├── services/                  # logika bisnis dan akses database
│   ├── shoeService.js
│   └── transactionService.js
├── utils/
│   ├── AppError.js            # error dengan HTTP status code
│   └── queryParser.js         # pembaca query parameter
├── scripts/
│   └── seed.js                # pengisi data contoh
├── postman/                   # koleksi Postman untuk pengujian
├── index.js                   # titik masuk: menyalakan server
├── package.json
├── .env.example
└── .gitignore
```

Alur sebuah request: `routes` -> `controllers` -> `services` -> `models` (MongoDB).

## Instalasi dan Menjalankan Server

1. Pastikan **Node.js** dan **MongoDB** sudah terpasang, dan server MongoDB sedang berjalan.
2. Clone repository lalu masuk ke foldernya:

   ```bash
   git clone <url-repository-ini>
   cd tsc-shoes-stock-api
   ```

3. Pasang dependencies:

   ```bash
   npm install
   ```

4. Buat file `.env` dari contohnya:

   ```bash
   # Windows (CMD)
   copy .env.example .env

   # Mac / Linux
   cp .env.example .env
   ```

   Isi bawaan sudah cocok untuk MongoDB lokal:

   ```
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/tsc_shoes_stock
   ```

5. (Opsional) Isi data contoh agar bisa langsung dicoba:

   ```bash
   npm run seed
   ```

   Untuk menghapus data lama lalu mengisi ulang: `npm run seed -- --reset`

6. Jalankan server:

   ```bash
   npm start        # mode biasa
   npm run dev      # mode pengembangan (otomatis restart)
   ```

   Server berjalan di `http://localhost:3000`.

## Daftar Endpoint

| Method | Endpoint | Fungsi | Status sukses |
|---|---|---|---|
| GET | `/` | Cek server berjalan | 200 |
| POST | `/shoes` | Tambah sepatu (ID dibuat otomatis, stok awal dicatat) | 201 |
| GET | `/shoes` | Daftar sepatu (filter, pencarian, sorting, pagination) | 200 |
| GET | `/shoes/:id` | Detail satu sepatu | 200 |
| PUT | `/shoes/:id` | Ubah data sepatu secara lengkap (nama, ukuran, harga) | 200 |
| PATCH | `/shoes/:id` | Ubah sebagian data sepatu | 200 |
| DELETE | `/shoes/:id` | Hapus sepatu | 200 |
| POST | `/shoes/:id/stok-masuk` | Tambah stok dan catat transaksi | 201 |
| POST | `/shoes/:id/stok-keluar` | Kurangi stok dan catat transaksi | 201 |
| GET | `/shoes/:id/transactions` | Riwayat transaksi satu sepatu | 200 |
| GET | `/transactions` | Riwayat semua transaksi | 200 |

### Path Parameter

`:id` adalah ID sepatu, contoh `GET /shoes/NE1234`. Huruf kecil juga diterima (`ne1234`).

### Query Parameter `GET /shoes`

| Parameter | Contoh | Fungsi |
|---|---|---|
| `merk` | `?merk=Nike` | Filter berdasarkan merek (tidak peka huruf besar/kecil) |
| `search` | `?search=air` | Cari kata pada nama sepatu |
| `ukuran` | `?ukuran=42` | Filter berdasarkan ukuran |
| `minHarga`, `maxHarga` | `?minHarga=1000000&maxHarga=2000000` | Filter rentang harga |
| `stokMaksimal` | `?stokMaksimal=5` | Tampilkan sepatu yang stoknya menipis |
| `sortBy`, `order` | `?sortBy=harga&order=asc` | Urutkan (`nama`, `merk`, `ukuran`, `harga`, `stok`, `createdAt`; `asc` atau `desc`) |
| `page`, `limit` | `?page=2&limit=5` | Pagination (bawaan: halaman 1, 10 data; maksimal limit 100) |

Parameter bisa digabung, contoh: `GET /shoes?merk=Adidas&sortBy=harga&order=desc&page=1&limit=3`

### Query Parameter `GET /transactions` dan `GET /shoes/:id/transactions`

| Parameter | Contoh | Fungsi |
|---|---|---|
| `jenis` | `?jenis=STOK KELUAR` | Filter jenis: `STOK AWAL`, `STOK MASUK`, `STOK KELUAR` |
| `shoeId` | `?shoeId=NE1234` | Filter berdasarkan sepatu (hanya untuk `/transactions`) |
| `order` | `?order=asc` | Urutan tanggal (bawaan: terbaru lebih dulu) |
| `page`, `limit` | `?page=1&limit=10` | Pagination |

### Contoh Request Body

`POST /shoes`

```json
{
  "merk": "Nike",
  "nama": "Air Max 90",
  "ukuran": 42,
  "harga": 2199000,
  "stok": 10
}
```

`PUT /shoes/:id` (semua field wajib) atau `PATCH /shoes/:id` (cukup sebagian)

```json
{
  "nama": "Air Max 90 Essential",
  "ukuran": 43,
  "harga": 2099000
}
```

`POST /shoes/:id/stok-masuk` dan `POST /shoes/:id/stok-keluar`

```json
{
  "jumlah": 5
}
```

### Format Response

Berhasil:

```json
{
  "success": true,
  "message": "Sepatu berhasil ditambahkan.",
  "data": { }
}
```

Gagal:

```json
{
  "success": false,
  "message": "Stok tidak mencukupi."
}
```

### HTTP Status Code

| Kode | Arti | Contoh kasus |
|---|---|---|
| 200 | OK | Data berhasil diambil, diubah, atau dihapus |
| 201 | Created | Sepatu baru atau transaksi stok berhasil dibuat |
| 400 | Bad Request | Merek tidak didukung, harga negatif, stok tidak cukup, JSON rusak, query tidak valid |
| 404 | Not Found | ID sepatu tidak ada, atau endpoint tidak ada |
| 500 | Internal Server Error | Kesalahan tak terduga di server |

## Aturan Bisnis

- ID dan merek sepatu **tidak dapat diubah** setelah dibuat.
- Stok **tidak diubah lewat PUT/PATCH**, hanya lewat `stok-masuk` dan `stok-keluar`, supaya riwayat transaksi selalu cocok dengan stok.
- Stok keluar **ditolak (400)** jika jumlahnya melebihi stok yang ada, sehingga stok tidak pernah negatif.
- Saat sepatu dihapus, **riwayat transaksinya tetap disimpan** dan ditandai "(data sepatu sudah dihapus)".

## Pengujian dengan Postman

1. Pastikan server berjalan dan data contoh sudah diisi (`npm run seed`).
2. Di Postman, pilih **Import** lalu pilih file `postman/TSC Shoes Stock API.postman_collection.json`.
3. Jalankan request satu per satu dari atas ke bawah, atau pakai **Run collection** untuk menjalankan semuanya. Setiap request sudah berisi pengecekan status code.

Koleksi mencakup: cek server, CRUD sepatu, semua query parameter, stok masuk dan keluar, riwayat transaksi, serta kasus error (400 dan 404).

## Dokumentasi Pengujian API

### 1. Struktur Postman
![Struktur Postman](docs/struktur%20postman.png)

### 2. Tambah Sepatu
![Tambah Sepatu](docs/tambah%20sepatu.png)

### 3. Ubah Harga
![Ubah Harga](docs/ubah%20harga.png)