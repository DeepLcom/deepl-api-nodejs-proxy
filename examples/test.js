#!/usr/bin/env node

/**
 * Test the DeepL API proxy
 * Make sure the proxy server is running first: npm start
 */

const axios = require("axios");
const { getPort } = require("../lib/config");

const PROXY_URL = `http://localhost:${getPort()}`;
const TEST_TEXT = "Hello! This is a test of the DeepL API proxy.";

async function testProxy() {
  console.log("Testing DeepL API proxy...");
  console.log(`Translating: "${TEST_TEXT}"\n`);

  try {
    const response = await axios.post(`${PROXY_URL}/v2/translate`, {
      text: [TEST_TEXT],
      target_lang: "DE",
    });

    console.log("German:", response.data.translations[0].text);

    const response2 = await axios.post(`${PROXY_URL}/v2/translate`, {
      text: [TEST_TEXT],
      target_lang: "FR",
    });

    console.log("French:", response2.data.translations[0].text);

    console.log("\nTest passed");
  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
    console.error("\nEnsure:");
    console.error("  1. Proxy is running (npm start)");
    console.error("  2. config.json has valid API key");
    process.exit(1);
  }
}

testProxy();
