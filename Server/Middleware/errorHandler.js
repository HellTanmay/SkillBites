import AppError from "../utils/error.js";

export function ErrorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.code === 11000 ? 409 :
    ["ValidationError", "CastError", "MulterError"].includes(err.name) ? 400 : 500);
  const message = err instanceof AppError && status < 500 ? err.message :
    status === 409 ? "Record already exists" : status < 500 ? "Invalid request" : "Internal server error";
  res.status(status).json({ success: false, message });
}
