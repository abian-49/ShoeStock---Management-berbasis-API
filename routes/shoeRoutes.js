import { Router } from "express";
import {
  createShoe,
  getShoes,
  getShoeById,
  updateShoePut,
  updateShoePatch,
  deleteShoe,
  stokMasuk,
  stokKeluar,
} from "../controllers/shoeController.js";
import { getTransactionsByShoe } from "../controllers/transactionController.js";

// Semua route di sini diawali dengan /shoes (lihat index.js)
const router = Router();

router.post("/", createShoe); //                       POST   /shoes
router.get("/", getShoes); //                          GET    /shoes?merk=&search=&sortBy=&page=...
router.get("/:id", getShoeById); //                    GET    /shoes/:id
router.put("/:id", updateShoePut); //                  PUT    /shoes/:id
router.patch("/:id", updateShoePatch); //              PATCH  /shoes/:id
router.delete("/:id", deleteShoe); //                  DELETE /shoes/:id
router.post("/:id/stok-masuk", stokMasuk); //          POST   /shoes/:id/stok-masuk
router.post("/:id/stok-keluar", stokKeluar); //        POST   /shoes/:id/stok-keluar
router.get("/:id/transactions", getTransactionsByShoe); // GET /shoes/:id/transactions

export default router;
