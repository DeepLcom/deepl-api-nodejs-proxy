#!/usr/bin/env node

const http = require("http");
const { getPort } = require("../lib/config");

const proxyPort = getPort();

console.log("Testing CORS middleware...");

function makeRequest(origin, expectedToPass) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: proxyPort,
      path: "/health",
      method: "GET",
      headers: {
        Origin: origin,
      },
    };

    const req = http.request(options, (res) => {
      const corsHeader = res.headers["access-control-allow-origin"];

      if (expectedToPass) {
        if (corsHeader === origin) {
          console.log(`PASS: Origin ${origin} allowed`);
          resolve();
        } else {
          console.error(`FAIL: Origin ${origin} should be allowed but wasn't`);
          reject(new Error("CORS check failed"));
        }
      } else {
        if (!corsHeader) {
          console.log(`PASS: Origin ${origin} correctly blocked`);
          resolve();
        } else {
          console.error(`FAIL: Origin ${origin} should be blocked but wasn't`);
          reject(new Error("CORS check failed"));
        }
      }
    });

    req.on("error", (err) => {
      console.error("FAIL: Request error:", err.message);
      console.error("Ensure proxy is running: npm start");
      reject(err);
    });

    req.end();
  });
}

async function runTests() {
  try {
    // Test localhost origins (should pass)
    await makeRequest("http://localhost:3000", true);
    await makeRequest("http://localhost:8080", true);
    await makeRequest("http://127.0.0.1:3000", true);
    await makeRequest("http://127.0.0.1:9999", true);

    // Test non-localhost origins (should fail)
    await makeRequest("http://example.com", false);
    await makeRequest("http://192.168.1.1:3000", false);

    console.log("\nAll CORS tests passed!");
    process.exit(0);
  } catch (err) {
    console.error("\nCORS tests failed");
    process.exit(1);
  }
}

runTests();
