#!/usr/bin/env node

const http = require("http");
const { getPort } = require("../lib/config");

const proxyPort = getPort();

console.log("Testing health endpoint...");

const options = {
  hostname: "localhost",
  port: proxyPort,
  path: "/health",
  method: "GET",
};

const req = http.request(options, (res) => {
  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const json = JSON.parse(data);

      if (
        json.status === "ok" &&
        typeof json.version === "string" &&
        typeof json.uptime === "number" &&
        typeof json.deepl_api === "string"
      ) {
        console.log("PASS: Health endpoint returned expected structure");
        console.log(JSON.stringify(json, null, 2));
        process.exit(0);
      } else {
        console.error("FAIL: Unexpected response structure");
        console.error(data);
        process.exit(1);
      }
    } catch (err) {
      console.error("FAIL: Invalid JSON response");
      console.error(data);
      process.exit(1);
    }
  });
});

req.on("error", (err) => {
  console.error("FAIL: Request error:", err.message);
  console.error("Ensure proxy is running: npm start");
  process.exit(1);
});

req.end();
