import { Router } from "express";
import { getTransactions } from "../controllers/transactionController.js";

// Semua route di sini diawali dengan /transactions (lihat index.js)
const router = Router();

router.get("/", getTransactions); // GET /transactions?jenis=&shoeId=&order=&page=&limit=

export default router;
