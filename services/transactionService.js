import { Shoe } from "../models/Shoe.js";
import { Transaction, JENIS_TRANSAKSI } from "../models/Transaction.js";
import { AppError } from "../utils/AppError.js";
import {
  bacaTeks,
  bacaPaginasi,
  bentukPaginasi,
} from "../utils/queryParser.js";

// Riwayat transaksi, dengan filter ?jenis= dan ?shoeId=, urutan ?order=, serta pagination.
export async function getTransactions(query = {}) {
  const filter = {};

  // ?jenis=STOK KELUAR (juga boleh ditulis stok_keluar atau stok keluar)
  const jenis = bacaTeks(query.jenis, "jenis");
  if (jenis !== undefined && jenis !== "") {
    const jenisBersih = jenis.toUpperCase().replace(/_/g, " ");
    if (!JENIS_TRANSAKSI.includes(jenisBersih)) {
      throw new AppError(
        `Jenis transaksi tidak valid. Pilihan: ${JENIS_TRANSAKSI.join(", ")}.`,
        400
      );
    }
    filter.jenis = jenisBersih;
  }

  // ?shoeId=NE1234
  const shoeId = bacaTeks(query.shoeId, "shoeId");
  if (shoeId !== undefined && shoeId !== "") {
    filter.shoeId = shoeId.toUpperCase();
  }

  // ?order=asc (default: yang terbaru lebih dulu)
  const order = (bacaTeks(query.order, "order") ?? "desc").toLowerCase();
  if (!["asc", "desc"].includes(order)) {
    throw new AppError("order harus berisi asc atau desc.", 400);
  }
  const arah = order === "asc" ? 1 : -1;

  const { page, limit, skip } = bacaPaginasi(query);

  const [transaksi, totalData] = await Promise.all([
    Transaction.find(filter)
      .sort({ tanggal: arah, _id: arah })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  // Tambahkan nama sepatu agar riwayat mudah dibaca.
  // Jika sepatunya sudah dihapus, tampilkan keterangan khusus.
  const idSepatu = [...new Set(transaksi.map((t) => t.shoeId))];
  const daftarSepatu = await Shoe.find({ _id: { $in: idSepatu } }).select("nama");
  const petaNama = new Map(daftarSepatu.map((s) => [s._id, s.nama]));

  const data = transaksi.map((t) => ({
    ...t.toJSON(),
    namaSepatu: petaNama.get(t.shoeId) ?? "(data sepatu sudah dihapus)",
  }));

  return { data, pagination: bentukPaginasi(page, limit, totalData) };
}
