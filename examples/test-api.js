#!/usr/bin/env node

/**
 * Test DeepL API proxy with real translation requests
 *
 * WARNING: This test makes real API calls that count against your DeepL quota
 */

const axios = require("axios");
const readline = require("readline");
const { getPort } = require("../lib/config");

const PROXY_URL = process.env.PROXY_URL || `http://localhost:${getPort()}`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function testTranslation() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  DeepL API Translation Tests");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  console.log("⚠️  WARNING: These tests make real API calls");
  console.log("   They will count against your DeepL API quota\n");

  const confirm = await question("Continue? (y/N): ");
  if (confirm.toLowerCase() !== "y") {
    console.log("\nTests cancelled");
    rl.close();
    process.exit(0);
  }

  console.log("\nStarting tests...\n");

  try {
    // Test 1: Basic translation
    console.log("Test 1: Basic translation (EN → DE)");
    const text1 = "Hello world!";
    const response1 = await axios.post(`${PROXY_URL}/v2/translate`, {
      text: [text1],
      target_lang: "DE",
    });
    console.log(`  Input:  ${text1}`);
    console.log(`  Output: ${response1.data.translations[0].text}`);
    console.log("  ✓ Passed\n");

    // Test 2: Multiple languages
    console.log("Test 2: Multiple translations (EN → FR, ES)");
    const text2 = "Good morning!";
    const [french, spanish] = await Promise.all([
      axios.post(`${PROXY_URL}/v2/translate`, {
        text: [text2],
        target_lang: "FR",
      }),
      axios.post(`${PROXY_URL}/v2/translate`, {
        text: [text2],
        target_lang: "ES",
      }),
    ]);
    console.log(`  Input:   ${text2}`);
    console.log(`  French:  ${french.data.translations[0].text}`);
    console.log(`  Spanish: ${spanish.data.translations[0].text}`);
    console.log("  ✓ Passed\n");

    // Test 3: Formality
    console.log("Test 3: Formality (informal → formal DE)");
    const text3 = "How are you?";
    const [informal, formal] = await Promise.all([
      axios.post(`${PROXY_URL}/v2/translate`, {
        text: [text3],
        target_lang: "DE",
        formality: "less",
      }),
      axios.post(`${PROXY_URL}/v2/translate`, {
        text: [text3],
        target_lang: "DE",
        formality: "more",
      }),
    ]);
    console.log(`  Input:    ${text3}`);
    console.log(`  Informal: ${informal.data.translations[0].text}`);
    console.log(`  Formal:   ${formal.data.translations[0].text}`);
    console.log("  ✓ Passed\n");

    // Test 4: Source language detection
    console.log("Test 4: Auto-detect source language");
    const text4 = "Bonjour le monde";
    const response4 = await axios.post(`${PROXY_URL}/v2/translate`, {
      text: [text4],
      target_lang: "EN-US",
    });
    console.log(`  Input:    ${text4}`);
    console.log(`  Detected: ${response4.data.translations[0].detected_source_language}`);
    console.log(`  Output:   ${response4.data.translations[0].text}`);
    console.log("  ✓ Passed\n");

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  ✓ All tests passed!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    rl.close();
  } catch (error) {
    console.error("\n✗ Test failed");
    console.error("Error:", error.response?.data?.message || error.message);
    console.error("\nEnsure:");
    console.error("  1. Proxy is running (npm start or docker-compose up)");
    console.error("  2. config.json has a valid API key");
    console.error("  3. API key has sufficient quota\n");
    rl.close();
    process.exit(1);
  }
}

testTranslation();
