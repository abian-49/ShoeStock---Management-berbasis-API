import * as shoeService from "../services/shoeService.js";

// Controller hanya mengurus request dan response HTTP.
// Logika bisnis dan akses database ada di services/shoeService.js.
// Setiap error ditangkap dengan try...catch lalu diteruskan ke error handler lewat next(error).

// POST /shoes
export async function createShoe(req, res, next) {
  try {
    const sepatu = await shoeService.createShoe(req.body);
    res.status(201).json({
      success: true,
      message: "Sepatu berhasil ditambahkan.",
      data: sepatu,
    });
  } catch (error) {
    next(error);
  }
}

// GET /shoes
export async function getShoes(req, res, next) {
  try {
    const { data, pagination } = await shoeService.getShoes(req.query);
    res.status(200).json({
      success: true,
      message: "Daftar sepatu berhasil diambil.",
      data,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

// GET /shoes/:id
export async function getShoeById(req, res, next) {
  try {
    const sepatu = await shoeService.getShoeById(req.params.id);
    res.status(200).json({
      success: true,
      message: "Data sepatu berhasil diambil.",
      data: sepatu,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /shoes/:id  (update lengkap)
export async function updateShoePut(req, res, next) {
  try {
    const sepatu = await shoeService.updateShoe(req.params.id, req.body, true);
    res.status(200).json({
      success: true,
      message: "Data sepatu berhasil diperbarui.",
      data: sepatu,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /shoes/:id  (update sebagian)
export async function updateShoePatch(req, res, next) {
  try {
    const sepatu = await shoeService.updateShoe(req.params.id, req.body, false);
    res.status(200).json({
      success: true,
      message: "Data sepatu berhasil diperbarui.",
      data: sepatu,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /shoes/:id
export async function deleteShoe(req, res, next) {
  try {
    const sepatu = await shoeService.deleteShoe(req.params.id);
    res.status(200).json({
      success: true,
      message: "Sepatu berhasil dihapus.",
      data: sepatu,
    });
  } catch (error) {
    next(error);
  }
}

// POST /shoes/:id/stok-masuk
export async function stokMasuk(req, res, next) {
  try {
    const hasil = await shoeService.ubahStok(
      req.params.id,
      "STOK MASUK",
      req.body?.jumlah
    );
    res.status(201).json({
      success: true,
      message: "Stok masuk berhasil dicatat.",
      data: hasil,
    });
  } catch (error) {
    next(error);
  }
}

// POST /shoes/:id/stok-keluar
export async function stokKeluar(req, res, next) {
  try {
    const hasil = await shoeService.ubahStok(
      req.params.id,
      "STOK KELUAR",
      req.body?.jumlah
    );
    res.status(201).json({
      success: true,
      message: "Stok keluar berhasil dicatat.",
      data: hasil,
    });
  } catch (error) {
    next(error);
  }
}
