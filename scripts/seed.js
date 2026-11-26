import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Shoe } from "../models/Shoe.js";
import { Transaction } from "../models/Transaction.js";
import { createShoe, ubahStok } from "../services/shoeService.js";

// Data contoh untuk demo dan pengujian (harga hanya contoh, bukan harga resmi).
const DATA_SEPATU = [
  { merk: "Nike", nama: "Air Force 1 '07", ukuran: 42, harga: 1549000, stok: 12 },
  { merk: "Nike", nama: "Pegasus 41", ukuran: 41, harga: 1929000, stok: 8 },
  { merk: "Adidas", nama: "Samba OG", ukuran: 42, harga: 1699000, stok: 15 },
  { merk: "Adidas", nama: "Ultraboost Light", ukuran: 43, harga: 2799000, stok: 5 },
  { merk: "Puma", nama: "Suede Classic", ukuran: 41, harga: 1299000, stok: 10 },
  { merk: "Puma", nama: "Velocity Nitro 3", ukuran: 42, harga: 1999000, stok: 6 },
  { merk: "ASICS", nama: "Gel-Kayano 31", ukuran: 42, harga: 2599000, stok: 7 },
  { merk: "ASICS", nama: "Gel-1130", ukuran: 40, harga: 1799000, stok: 9 },
  { merk: "On Cloud", nama: "Cloudmonster", ukuran: 42, harga: 3099000, stok: 4 },
  { merk: "On Cloud", nama: "Cloud 5", ukuran: 41, harga: 2399000, stok: 6 },
  { merk: "New Balance", nama: "530", ukuran: 42, harga: 1799000, stok: 11 },
  { merk: "New Balance", nama: "574", ukuran: 43, harga: 1599000, stok: 3 },
  { merk: "Vans", nama: "Old Skool", ukuran: 41, harga: 999000, stok: 14 },
  { merk: "Vans", nama: "Sk8-Hi", ukuran: 42, harga: 1199000, stok: 2 },
  { merk: "Converse", nama: "Chuck Taylor All Star", ukuran: 40, harga: 799000, stok: 20 },
  { merk: "Converse", nama: "Chuck 70", ukuran: 42, harga: 1299000, stok: 0 },
];

async function jalankanSeed() {
  try {
    await connectDatabase();

    const pakaiReset = process.argv.includes("--reset");
    const jumlahSekarang = await Shoe.countDocuments();

    if (jumlahSekarang > 0 && !pakaiReset) {
      console.log(
        `Database sudah berisi ${jumlahSekarang} sepatu. ` +
          'Jalankan "npm run seed -- --reset" untuk menghapus data lama lalu mengisi ulang.'
      );
      return;
    }

    if (pakaiReset) {
      await Shoe.deleteMany({});
      await Transaction.deleteMany({});
      console.log("Data lama dihapus.");
    }

    const dibuat = [];
    for (const item of DATA_SEPATU) {
      dibuat.push(await createShoe(item));
    }

    // Beberapa transaksi contoh supaya riwayatnya tidak kosong
    await ubahStok(dibuat[0]._id, "STOK KELUAR", 3);
    await ubahStok(dibuat[2]._id, "STOK KELUAR", 5);
    await ubahStok(dibuat[3]._id, "STOK MASUK", 10);
    await ubahStok(dibuat[13]._id, "STOK KELUAR", 1);

    console.log(`Berhasil menambahkan ${dibuat.length} sepatu beserta riwayat transaksinya.`);
  } catch (error) {
    console.error("Seed gagal:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

jalankanSeed();
