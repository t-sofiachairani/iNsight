// src/middleware/errorHandler.js

/**
 * Global error handler middleware - Supabase focused
 */
export function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err.message);

  // Supabase specific errors
  if (err.message?.includes('Supabase error')) {
    return res.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'Database operation failed',
      details: err.message,
    });
  }

  if (err.message?.includes('no rows') || err.message?.includes('No data')) {
    return res.status(404).json({
      status: 'error',
      statusCode: 404,
      message: 'Resource not found',
    });
  }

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
