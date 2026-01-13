#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

console.log("Testing config loading...");

// Test 1: Config validation
try {
  const { loadConfig } = require("../lib/config");

  // Should load successfully if config.json exists
  if (!fs.existsSync("config.json")) {
    console.log("SKIP: config.json not found (run npm run setup)");
    process.exit(0);
  }

  const config = loadConfig();

  // Validate structure
  if (!config.deepl || !config.deepl.api_key) {
    console.error("FAIL: Missing deepl.api_key in config");
    process.exit(1);
  }

  if (!config.server || typeof config.server.port !== "number") {
    console.error("FAIL: Missing or invalid server.port in config");
    process.exit(1);
  }

  if (config.server.port < 1 || config.server.port > 65535) {
    console.error("FAIL: Invalid port range");
    process.exit(1);
  }

  // Validate that host is not in config (should be forced to 127.0.0.1)
  if (config.server.host !== undefined) {
    console.log("NOTE: server.host should not be in config (will be ignored)");
  }

  // Validate that CORS is not in config (should be hardcoded)
  if (config.cors !== undefined) {
    console.log("NOTE: cors config should not be in config (will be ignored)");
  }

  console.log("PASS: Config structure valid");
  console.log("  - API key present:", config.deepl.api_key ? "yes" : "no");
  console.log("  - Port:", config.server.port);

  process.exit(0);
} catch (err) {
  console.error("FAIL: Error loading config:", err.message);
  process.exit(1);
}
