export function notFound(req, res) {
  res.status(404).json({ message: "The requested resource was not found." });
}

export function errorHandler(error, req, res, _next) {
  if (error.code === 11000) return res.status(409).json({ message: "That record already exists." });
  if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid record identifier." });
  if (error.name === "MulterError") return res.status(400).json({ message: error.message });
  console.error(error);
  const status = error.status || 500;
  res.status(status).json({ message: status < 500 || process.env.NODE_ENV !== "production" ? error.message : "An unexpected server error occurred." });
}
