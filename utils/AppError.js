// Error buatan sendiri yang membawa HTTP status code.
// Contoh: throw new AppError("Sepatu tidak ditemukan.", 404);
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
