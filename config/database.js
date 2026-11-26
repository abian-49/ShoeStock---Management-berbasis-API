import mongoose from "mongoose";

// Menghubungkan aplikasi ke MongoDB memakai alamat dari file .env
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI belum diatur. Salin .env.example menjadi .env lalu isi nilainya."
    );
  }

  // Jika server MongoDB tidak ditemukan dalam 5 detik, langsung gagal dengan pesan jelas.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Terhubung ke MongoDB (database: ${mongoose.connection.name})`);
}
