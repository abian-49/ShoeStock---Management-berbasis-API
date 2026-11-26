import { Shoe } from "../models/Shoe.js";
import { Transaction } from "../models/Transaction.js";
import { NAMA_MEREK, cariMerek } from "../config/brands.js";
import { AppError } from "../utils/AppError.js";
import {
  bacaTeks,
  bacaAngka,
  bacaPaginasi,
  bentukPaginasi,
} from "../utils/queryParser.js";

// Field yang boleh dipakai untuk pengurutan (?sortBy=...)
const FIELD_URUT = ["nama", "merk", "ukuran", "harga", "stok", "createdAt"];

// Field yang boleh diubah lewat PUT/PATCH.
// ID dan merek bersifat tetap (awalan ID mengikuti merek),
// sedangkan stok hanya berubah lewat stok-masuk / stok-keluar agar riwayatnya konsisten.
const FIELD_BOLEH_DIUBAH = ["nama", "ukuran", "harga"];
const FIELD_TERKUNCI = ["id", "_id", "merk", "stok"];

// ---------------------------------------------------------------------------
// Helper validasi
// ---------------------------------------------------------------------------

function keAngka(nilai) {
  if (nilai === undefined || nilai === null || nilai === "") return NaN;
  return Number(nilai);
}

function validasiNama(nama) {
  if (typeof nama !== "string" || nama.trim() === "") {
    throw new AppError("Nama sepatu wajib diisi dan berupa teks.", 400);
  }
  return nama.trim();
}

function validasiUkuran(nilai) {
  const ukuran = keAngka(nilai);
  if (!Number.isInteger(ukuran) || ukuran <= 0) {
    throw new AppError("Ukuran harus berupa bilangan bulat lebih dari 0.", 400);
  }
  return ukuran;
}

function validasiHarga(nilai) {
  const harga = keAngka(nilai);
  if (!Number.isFinite(harga) || harga <= 0) {
    throw new AppError("Harga harus berupa angka lebih dari 0.", 400);
  }
  return harga;
}

function validasiStokAwal(nilai) {
  if (nilai === undefined) return 0; // stok awal boleh tidak diisi
  const stok = keAngka(nilai);
  if (!Number.isInteger(stok) || stok < 0) {
    throw new AppError("Stok awal harus berupa bilangan bulat 0 atau lebih.", 400);
  }
  return stok;
}

function validasiJumlah(nilai) {
  const jumlah = keAngka(nilai);
  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    throw new AppError("Jumlah harus berupa bilangan bulat lebih dari 0.", 400);
  }
  return jumlah;
}

// ID dari URL dirapikan: spasi dibuang dan huruf dibuat besar (ne1234 -> NE1234)
function normalisasiId(id) {
  return String(id).trim().toUpperCase();
}

function escapeRegex(teks) {
  return teks.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Membuat ID unik: awalan merek + 4 angka acak, dicek agar tidak kembar.
async function buatIdSepatu(awalan) {
  for (let percobaan = 0; percobaan < 20; percobaan++) {
    const angka = Math.floor(1000 + Math.random() * 9000);
    const id = `${awalan}${angka}`;
    const sudahAda = await Shoe.exists({ _id: id });
    if (!sudahAda) return id;
  }
  throw new AppError("Gagal membuat ID unik, silakan coba lagi.", 500);
}

// ---------------------------------------------------------------------------
// CREATE
// ---------------------------------------------------------------------------

export async function createShoe(data) {
  const { merk, nama, ukuran, harga, stok } = data ?? {};

  const merek = cariMerek(merk);
  if (!merek) {
    throw new AppError(
      `Merek tidak didukung. Pilihan: ${NAMA_MEREK.join(", ")}.`,
      400
    );
  }

  const namaBersih = validasiNama(nama);
  const ukuranValid = validasiUkuran(ukuran);
  const hargaValid = validasiHarga(harga);
  const stokAwal = validasiStokAwal(stok);

  const id = await buatIdSepatu(merek.awalan);

  const sepatu = await Shoe.create({
    _id: id,
    merk: merek.nama,
    nama: namaBersih,
    ukuran: ukuranValid,
    harga: hargaValid,
    stok: stokAwal,
  });

  // Stok awal ikut dicatat di riwayat transaksi
  if (stokAwal > 0) {
    await Transaction.create({
      shoeId: sepatu._id,
      jenis: "STOK AWAL",
      jumlah: stokAwal,
    });
  }

  return sepatu;
}

// ---------------------------------------------------------------------------
// READ (daftar, dengan filter / pencarian / pengurutan / pagination)
// ---------------------------------------------------------------------------

export async function getShoes(query = {}) {
  const filter = {};

  // ?merk=Nike (tidak peka huruf besar/kecil)
  const merk = bacaTeks(query.merk, "merk");
  if (merk !== undefined && merk !== "") {
    const merek = cariMerek(merk);
    if (!merek) {
      throw new AppError(
        `Merek "${merk}" tidak dikenal. Pilihan: ${NAMA_MEREK.join(", ")}.`,
        400
      );
    }
    filter.merk = merek.nama;
  }

  // ?search=air (mencari kata pada nama sepatu)
  const search = bacaTeks(query.search, "search");
  if (search !== undefined && search !== "") {
    filter.nama = { $regex: escapeRegex(search), $options: "i" };
  }

  // ?ukuran=42
  const ukuran = bacaAngka(query.ukuran, "ukuran");
  if (ukuran !== undefined) filter.ukuran = ukuran;

  // ?minHarga=1000000&maxHarga=2000000
  const minHarga = bacaAngka(query.minHarga, "minHarga");
  const maxHarga = bacaAngka(query.maxHarga, "maxHarga");
  if (minHarga !== undefined && maxHarga !== undefined && minHarga > maxHarga) {
    throw new AppError("minHarga tidak boleh lebih besar dari maxHarga.", 400);
  }
  if (minHarga !== undefined || maxHarga !== undefined) {
    filter.harga = {};
    if (minHarga !== undefined) filter.harga.$gte = minHarga;
    if (maxHarga !== undefined) filter.harga.$lte = maxHarga;
  }

  // ?stokMaksimal=5 (menampilkan sepatu yang stoknya menipis)
  const stokMaksimal = bacaAngka(query.stokMaksimal, "stokMaksimal");
  if (stokMaksimal !== undefined) filter.stok = { $lte: stokMaksimal };

  // ?sortBy=harga&order=asc
  const sortBy = bacaTeks(query.sortBy, "sortBy") ?? "createdAt";
  const orderBawaan = query.sortBy === undefined ? "desc" : "asc";
  const order = (bacaTeks(query.order, "order") ?? orderBawaan).toLowerCase();
  if (!FIELD_URUT.includes(sortBy)) {
    throw new AppError(
      `sortBy tidak valid. Pilihan: ${FIELD_URUT.join(", ")}.`,
      400
    );
  }
  if (!["asc", "desc"].includes(order)) {
    throw new AppError("order harus berisi asc atau desc.", 400);
  }
  const arah = order === "asc" ? 1 : -1;

  // ?page=1&limit=10
  const { page, limit, skip } = bacaPaginasi(query);

  const [data, totalData] = await Promise.all([
    Shoe.find(filter).sort({ [sortBy]: arah, _id: 1 }).skip(skip).limit(limit),
    Shoe.countDocuments(filter),
  ]);

  return { data, pagination: bentukPaginasi(page, limit, totalData) };
}

// ---------------------------------------------------------------------------
// READ (satu sepatu)
// ---------------------------------------------------------------------------

export async function getShoeById(id) {
  const idBersih = normalisasiId(id);
  const sepatu = await Shoe.findById(idBersih);
  if (!sepatu) {
    throw new AppError(`Sepatu dengan ID ${idBersih} tidak ditemukan.`, 404);
  }
  return sepatu;
}

// ---------------------------------------------------------------------------
// UPDATE
// penuh = true  -> PUT   (nama, ukuran, dan harga semuanya wajib dikirim)
// penuh = false -> PATCH (cukup kirim field yang ingin diubah)
// ---------------------------------------------------------------------------

export async function updateShoe(id, data, penuh) {
  const body = data ?? {};

  const terkunci = FIELD_TERKUNCI.filter((field) => field in body);
  if (terkunci.length > 0) {
    throw new AppError(
      `Field berikut tidak dapat diubah: ${terkunci.join(", ")}. ` +
        "ID dan merek bersifat tetap, sedangkan stok diubah lewat endpoint stok-masuk atau stok-keluar.",
      400
    );
  }

  if (penuh) {
    const kurang = FIELD_BOLEH_DIUBAH.filter((field) => body[field] === undefined);
    if (kurang.length > 0) {
      throw new AppError(
        `PUT membutuhkan semua field (${FIELD_BOLEH_DIUBAH.join(", ")}). ` +
          `Yang belum diisi: ${kurang.join(", ")}. Gunakan PATCH untuk mengubah sebagian data.`,
        400
      );
    }
  }

  const perubahan = {};
  if (body.nama !== undefined) perubahan.nama = validasiNama(body.nama);
  if (body.ukuran !== undefined) perubahan.ukuran = validasiUkuran(body.ukuran);
  if (body.harga !== undefined) perubahan.harga = validasiHarga(body.harga);

  if (Object.keys(perubahan).length === 0) {
    throw new AppError(
      `Tidak ada data yang diubah. Kirim minimal salah satu: ${FIELD_BOLEH_DIUBAH.join(", ")}.`,
      400
    );
  }

  const idBersih = normalisasiId(id);
  const sepatu = await Shoe.findByIdAndUpdate(idBersih, perubahan, {
    new: true,
    runValidators: true,
  });
  if (!sepatu) {
    throw new AppError(`Sepatu dengan ID ${idBersih} tidak ditemukan.`, 404);
  }
  return sepatu;
}

// ---------------------------------------------------------------------------
// DELETE (riwayat transaksi sepatu tetap disimpan)
// ---------------------------------------------------------------------------

export async function deleteShoe(id) {
  const idBersih = normalisasiId(id);
  const sepatu = await Shoe.findByIdAndDelete(idBersih);
  if (!sepatu) {
    throw new AppError(`Sepatu dengan ID ${idBersih} tidak ditemukan.`, 404);
  }
  return sepatu;
}

// ---------------------------------------------------------------------------
// STOK MASUK dan STOK KELUAR
// ---------------------------------------------------------------------------

export async function ubahStok(id, jenis, jumlahInput) {
  const idBersih = normalisasiId(id);
  const jumlah = validasiJumlah(jumlahInput);

  let sepatu;
  if (jenis === "STOK MASUK") {
    sepatu = await Shoe.findOneAndUpdate(
      { _id: idBersih },
      { $inc: { stok: jumlah } },
      { new: true }
    );
  } else {
    // Stok hanya dikurangi jika jumlahnya mencukupi. Pengecekan dan pengurangan
    // dilakukan dalam satu perintah ke database agar stok tidak bisa menjadi negatif.
    sepatu = await Shoe.findOneAndUpdate(
      { _id: idBersih, stok: { $gte: jumlah } },
      { $inc: { stok: -jumlah } },
      { new: true }
    );
  }

  if (!sepatu) {
    const sepatuAda = await Shoe.exists({ _id: idBersih });
    if (!sepatuAda) {
      throw new AppError(`Sepatu dengan ID ${idBersih} tidak ditemukan.`, 404);
    }
    throw new AppError("Stok tidak mencukupi.", 400);
  }

  const transaksi = await Transaction.create({
    shoeId: sepatu._id,
    jenis,
    jumlah,
  });

  return { sepatu, transaksi };
}
