#!/usr/bin/env node

const fs = require("fs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log("===================================");
  console.log("DeepL API Proxy - Setup");
  console.log("===================================\n");

  if (fs.existsSync("config.json")) {
    const overwrite = await question("config.json exists. Overwrite? (y/N): ");
    if (!overwrite.toLowerCase().startsWith("y")) {
      console.log("Setup cancelled.");
      rl.close();
      process.exit(0);
    }
  }

  console.log("DeepL API Key");
  const apiKey = await question("API Key: ");

  if (!apiKey || apiKey.trim() === "") {
    console.error("ERROR: API key is required");
    rl.close();
    process.exit(1);
  }

  console.log("\nAPI Type");
  console.log("  Pro:  Standard DeepL API (https://api.deepl.com)");
  console.log("  Free: DeepL API Free plan (https://api-free.deepl.com)");
  const apiTypeInput = await question("API Type (pro/free, default: pro): ");
  const apiType = apiTypeInput.trim().toLowerCase() || "pro";

  if (apiType !== "pro" && apiType !== "free") {
    console.error("ERROR: API type must be 'pro' or 'free'");
    rl.close();
    process.exit(1);
  }

  const portInput = await question("\nPort (default: 3000): ");
  const port = parseInt(portInput) || 3000;

  if (isNaN(port) || port < 1 || port > 65535) {
    console.error("ERROR: Invalid port number");
    rl.close();
    process.exit(1);
  }

  const config = {
    deepl: {
      api_key: apiKey.trim(),
      api_type: apiType,
    },
    server: {
      port: port,
    },
  };

  fs.writeFileSync("config.json", JSON.stringify(config, null, 2));
  console.log("\nConfiguration saved to config.json\n");

  console.log("Setup complete!");
  console.log("  - API Type: " + apiType);
  console.log("  - Proxy will run on localhost (127.0.0.1) only");
  console.log("  - Port: " + port);
  console.log("\nNext steps:");
  console.log("  - Start proxy: npm start");
  console.log("  - Run tests: npm test");

  rl.close();
}

main().catch((err) => {
  console.error("ERROR: Setup failed:", err.message);
  rl.close();
  process.exit(1);
});
