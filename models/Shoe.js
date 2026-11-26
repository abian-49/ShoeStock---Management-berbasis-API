import mongoose from "mongoose";
import { NAMA_MEREK } from "../config/brands.js";

const bilanganBulat = {
  validator: Number.isInteger,
  message: "{PATH} harus berupa bilangan bulat.",
};

const shoeSchema = new mongoose.Schema(
  {
    // ID dibuat sendiri (contoh: NE1234), jadi dipakai langsung sebagai _id.
    _id: { type: String, required: true },
    merk: {
      type: String,
      required: [true, "Merek wajib diisi."],
      enum: { values: NAMA_MEREK, message: "Merek tidak didukung." },
    },
    nama: {
      type: String,
      required: [true, "Nama sepatu wajib diisi."],
      trim: true,
    },
    ukuran: {
      type: Number,
      required: [true, "Ukuran wajib diisi."],
      min: [1, "Ukuran harus lebih dari 0."],
      validate: bilanganBulat,
    },
    harga: {
      type: Number,
      required: [true, "Harga wajib diisi."],
      min: [1, "Harga harus lebih dari 0."],
    },
    stok: {
      type: Number,
      required: [true, "Stok wajib diisi."],
      min: [0, "Stok tidak boleh negatif."],
      default: 0,
      validate: bilanganBulat,
    },
  },
  {
    timestamps: true, // otomatis membuat createdAt dan updatedAt
    versionKey: false,
    toJSON: {
      // Di response, tampilkan _id sebagai "id" dan letakkan di paling atas.
      transform(doc, ret) {
        const { _id, ...sisa } = ret;
        return { id: _id, ...sisa };
      },
    },
  }
);

// Model "Shoe" otomatis memakai koleksi "shoes" di MongoDB.
export const Shoe = mongoose.model("Shoe", shoeSchema);
