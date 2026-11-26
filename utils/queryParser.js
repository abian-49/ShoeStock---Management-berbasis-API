import { AppError } from "./AppError.js";

// Mengambil parameter teks dari query string.
// Mengembalikan undefined jika parameter tidak dikirim.
export function bacaTeks(nilai, namaParameter) {
  if (nilai === undefined) return undefined;
  if (typeof nilai !== "string") {
    throw new AppError(
      `Parameter ${namaParameter} hanya boleh diisi satu nilai berupa teks.`,
      400
    );
  }
  return nilai.trim();
}

// Mengambil parameter angka dari query string.
// Mengembalikan undefined jika parameter tidak dikirim.
export function bacaAngka(nilai, namaParameter) {
  const teks = bacaTeks(nilai, namaParameter);
  if (teks === undefined) return undefined;

  const angka = Number(teks);
  if (teks === "" || !Number.isFinite(angka)) {
    throw new AppError(`Parameter ${namaParameter} harus berupa angka.`, 400);
  }
  return angka;
}

// Membaca ?page= dan ?limit= untuk pagination (default: halaman 1, 10 data per halaman).
export function bacaPaginasi(query) {
  const page = bacaAngka(query.page, "page") ?? 1;
  const limit = bacaAngka(query.limit, "limit") ?? 10;

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Parameter page harus bilangan bulat minimal 1.", 400);
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError(
      "Parameter limit harus bilangan bulat antara 1 sampai 100.",
      400
    );
  }

  return { page, limit, skip: (page - 1) * limit };
}

// Membentuk informasi pagination untuk response.
export function bentukPaginasi(page, limit, totalData) {
  return {
    page,
    limit,
    totalData,
    totalPages: Math.ceil(totalData / limit),
  };
}
