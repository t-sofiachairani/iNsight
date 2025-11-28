// src/middleware/errorHandler.js

/**
 * Global error handler middleware
 */
export function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err.message);

  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({
    status: "error",
    statusCode: status,
    message: message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

export default errorHandler;
