function createCorsMiddleware() {
  return (req, res, next) => {
    const origin = req.headers.origin;

    // Allow any localhost origin (http/https on localhost or 127.0.0.1)
    if (origin) {
      try {
        const url = new URL(origin);
        const validHosts = ["localhost", "127.0.0.1"];

        if (validHosts.includes(url.hostname)) {
          res.setHeader("Access-Control-Allow-Origin", origin);
          res.setHeader(
            "Access-Control-Allow-Methods",
            "GET, POST, PUT, DELETE, OPTIONS",
          );
          res.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization",
          );
        }
      } catch (err) {
        // Invalid URL format, ignore
      }
    }

    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }

    next();
  };
}

function errorHandler(err, req, res, next) {
  const timestamp = new Date().toISOString();

  // Log the error with context
  console.error(`[${timestamp}] Error:`, {
    method: req.method,
    url: req.url,
    error: err.message,
    stack: err.stack,
  });

  // Don't send response if headers already sent
  if (res.headersSent) {
    return next(err);
  }

  // Send error response
  res.status(err.status || 500).json({
    error: {
      message: err.message || "Internal server error",
      status: err.status || 500,
    },
  });
}

module.exports = { createCorsMiddleware, errorHandler };
