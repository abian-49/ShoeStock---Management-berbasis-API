// Daftar merek yang didukung beserta awalan ID-nya.
// Contoh: sepatu Nike mendapat ID seperti NE1234, Adidas seperti AS1234.
// Untuk menambah merek baru, cukup tambahkan satu baris di sini.
export const BRANDS = [
  { nama: "Nike", awalan: "NE" },
  { nama: "Adidas", awalan: "AS" },
  { nama: "Puma", awalan: "PA" },
  { nama: "ASICS", awalan: "AC" },
  { nama: "On Cloud", awalan: "ON" },
  { nama: "New Balance", awalan: "NB" },
  { nama: "Vans", awalan: "VA" },
  { nama: "Converse", awalan: "CO" },
];

export const NAMA_MEREK = BRANDS.map((merek) => merek.nama);

// Mencari merek tanpa peduli huruf besar/kecil.
// Mengembalikan objek merek, atau undefined jika tidak ditemukan.
export function cariMerek(input) {
  if (typeof input !== "string") return undefined;
  const kunci = input.trim().toLowerCase();
  return BRANDS.find((merek) => merek.nama.toLowerCase() === kunci);
}
