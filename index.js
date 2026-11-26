import "dotenv/config";
import express from "express";
import { connectDatabase } from "./config/database.js";
import shoeRoutes from "./routes/shoeRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Agar request body berformat JSON bisa dibaca lewat req.body
app.use(express.json());

// Endpoint awal untuk memastikan server hidup
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Selamat datang di TSC Shoes Stock API. Server berhasil berjalan.",
  });
});

app.use("/shoes", shoeRoutes);
app.use("/transactions", transactionRoutes);

// Dua middleware ini harus diletakkan paling akhir
app.use(notFoundHandler);
app.use(errorHandler);

// Server baru dinyalakan setelah koneksi ke database berhasil
async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Gagal menjalankan server:", error.message);
    process.exit(1);
  }
}

startServer();
