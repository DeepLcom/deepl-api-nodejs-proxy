#!/usr/bin/env node

console.log("Testing error handler middleware...");

try {
  const { errorHandler } = require("../lib/middleware");

  // Test that error handler is exported
  if (typeof errorHandler !== "function") {
    console.error("FAIL: errorHandler is not a function");
    process.exit(1);
  }

  // Test error handler signature
  if (errorHandler.length !== 4) {
    console.error("FAIL: errorHandler should have 4 parameters (err, req, res, next)");
    process.exit(1);
  }

  console.log("PASS: Error handler middleware exported correctly");

  // Test that error handler sends response
  const mockReq = { method: "GET", url: "/test" };
  let responseStatus = null;
  let responseData = null;
  const mockRes = {
    headersSent: false,
    status: (code) => {
      responseStatus = code;
      return mockRes;
    },
    json: (data) => {
      responseData = data;
    },
  };
  const mockNext = () => {};

  // Test generic error - should send 500 response
  const genericError = new Error("Test error");
  errorHandler(genericError, mockReq, mockRes, mockNext);

  if (responseStatus === 500 && responseData?.error?.message) {
    console.log("PASS: Error handler sends response correctly");
  } else {
    console.error("FAIL: Error handler did not send proper response");
    process.exit(1);
  }

  // Test that headers already sent is handled
  const mockRes2 = { headersSent: true };
  let nextCalled2 = false;
  const mockNext2 = () => { nextCalled2 = true; };

  const headersSentError = new Error("Headers already sent error");
  errorHandler(headersSentError, mockReq, mockRes2, mockNext2);

  if (nextCalled2) {
    console.log("PASS: Headers already sent handled correctly");
  } else {
    console.error("FAIL: Headers already sent not handled");
    process.exit(1);
  }

  console.log("\nAll error handler tests passed!");
  process.exit(0);
} catch (err) {
  console.error("FAIL: Error in test:", err.message);
  process.exit(1);
}
