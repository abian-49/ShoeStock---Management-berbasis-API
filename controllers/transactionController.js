import * as transactionService from "../services/transactionService.js";

// GET /transactions
export async function getTransactions(req, res, next) {
  try {
    const { data, pagination } = await transactionService.getTransactions(req.query);
    res.status(200).json({
      success: true,
      message: "Riwayat transaksi berhasil diambil.",
      data,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

// GET /shoes/:id/transactions
export async function getTransactionsByShoe(req, res, next) {
  try {
    const { data, pagination } = await transactionService.getTransactions({
      ...req.query,
      shoeId: req.params.id,
    });
    res.status(200).json({
      success: true,
      message: "Riwayat transaksi sepatu berhasil diambil.",
      data,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}
