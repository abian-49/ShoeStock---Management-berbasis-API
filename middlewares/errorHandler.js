import { AppError } from "../utils/AppError.js";

// Dipanggil jika tidak ada route yang cocok dengan request -> 404
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

// Penanganan error terpusat. Semua error dari controller (next(error)) berakhir di sini.
// Express mengenali error handler dari jumlah parameternya (harus 4), jadi "next" jangan dihapus.
export function errorHandler(err, req, res, next) {
  // Error yang sengaja kita lempar (validasi, data tidak ditemukan, stok kurang, dll.)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  // Request body bukan JSON yang valid
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Format JSON pada request body tidak valid.",
    });
  }

  // Validasi dari skema Mongoose
  if (err.name === "ValidationError") {
    const daftarPesan = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Data tidak valid.",
      errors: daftarPesan,
    });
  }

  // Tipe data salah, misalnya teks dikirim ke field angka
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Nilai untuk ${err.path} tidak valid.`,
    });
  }

  // Selain itu: kesalahan tak terduga di server -> 500
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server.",
  });
}
