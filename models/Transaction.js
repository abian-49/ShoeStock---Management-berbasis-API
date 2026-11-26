import mongoose from "mongoose";

export const JENIS_TRANSAKSI = ["STOK AWAL", "STOK MASUK", "STOK KELUAR"];

const transactionSchema = new mongoose.Schema(
  {
    // ID sepatu (contoh: NE1234). Riwayat tetap tersimpan walaupun sepatunya dihapus.
    shoeId: { type: String, required: [true, "ID sepatu wajib diisi."], index: true },
    jenis: {
      type: String,
      required: [true, "Jenis transaksi wajib diisi."],
      enum: { values: JENIS_TRANSAKSI, message: "Jenis transaksi tidak valid." },
    },
    jumlah: {
      type: Number,
      required: [true, "Jumlah wajib diisi."],
      min: [1, "Jumlah harus lebih dari 0."],
      validate: {
        validator: Number.isInteger,
        message: "Jumlah harus berupa bilangan bulat.",
      },
    },
    tanggal: { type: Date, default: Date.now },
  },
  {
    versionKey: false,
    toJSON: {
      transform(doc, ret) {
        const { _id, ...sisa } = ret;
        return { id: _id, ...sisa };
      },
    },
  }
);

// Model "Transaction" otomatis memakai koleksi "transactions" di MongoDB.
export const Transaction = mongoose.model("Transaction", transactionSchema);
