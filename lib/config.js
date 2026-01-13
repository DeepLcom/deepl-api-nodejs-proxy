const fs = require("fs");
const path = require("path");

function loadConfig() {
  const configPath = path.join(__dirname, "..", "config.json");

  if (!fs.existsSync(configPath)) {
    console.error("ERROR: config.json not found");
    console.error("Run: npm run setup");
    console.error("Or copy config.json.example to config.json");
    process.exit(1);
  }

  let config;
  try {
    const configFile = fs.readFileSync(configPath, "utf8");
    config = JSON.parse(configFile);
  } catch (err) {
    console.error("ERROR: Failed to parse config.json:", err.message);
    process.exit(1);
  }

  if (!config.deepl?.api_key) {
    console.error("ERROR: Missing API key in config.json");
    console.error("Run: npm run setup");
    process.exit(1);
  }

  config.deepl.api_type = config.deepl.api_type || "pro";

  // Validate api_type
  if (config.deepl.api_type !== "pro" && config.deepl.api_type !== "free") {
    console.error("ERROR: Invalid api_type in config.json");
    console.error("Must be 'pro' or 'free'");
    process.exit(1);
  }

  config.server = config.server || {};
  config.server.port = config.server.port || 3000;

  // Set base URL based on API type
  config.deepl.base_url = getDeeplBaseUrl(config.deepl.api_type);

  return config;
}

function getDeeplBaseUrl(apiType) {
  return apiType === "free"
    ? "https://api-free.deepl.com"
    : "https://api.deepl.com";
}

/**
 * Lightweight function to read just the port from config.json
 * Used by tests, examples, and scripts that don't need full config validation
 * @returns {number} Port number from config.json (defaults to 3000)
 */
function getPort() {
  try {
    const configPath = path.join(__dirname, "..", "config.json");
    const configFile = fs.readFileSync(configPath, "utf8");
    const config = JSON.parse(configFile);
    return config.server?.port || 3000;
  } catch (err) {
    // Fallback to default if config can't be read
    return 3000;
  }
}

module.exports = { loadConfig, getDeeplBaseUrl, getPort };
