#!/usr/bin/env node

/**
 * Test document translation with DeepL API proxy
 *
 * WARNING: This test makes real API calls that count against your DeepL quota
 */

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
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

async function testDocumentTranslation() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  DeepL Document Translation Test");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  console.log("⚠️  WARNING: This test makes real API calls");
  console.log("   It will count against your DeepL API quota");
  console.log("   Document translation requires a Pro API plan\n");

  const confirm = await question("Continue? (y/N): ");
  if (confirm.toLowerCase() !== "y") {
    console.log("\nTest cancelled");
    rl.close();
    process.exit(0);
  }

  console.log("\nStarting test...");

  try {
    const testFilePath = path.join(__dirname, "test-document.txt");
    const fileBuffer = fs.readFileSync(testFilePath);

    console.log("\n1. Uploading document for translation...");
    const formData = new FormData();

    formData.append("file", fileBuffer, {
      filename: "test-document.txt",
      contentType: "text/plain",
    });

    formData.append("target_lang", "DE");

    const uploadResponse = await axios.post(
      `${PROXY_URL}/v2/document`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
      },
    );

    const { document_id, document_key } = uploadResponse.data;
    console.log("  ✓ Document uploaded (ID: " + document_id.substring(0, 8) + "...)");

    console.log("\n2. Checking translation status...");
    let status = "translating";
    while (status === "translating" || status === "queued") {
      const statusResponse = await axios.post(
        `${PROXY_URL}/v2/document/${document_id}`,
        new URLSearchParams({ document_key }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
      );

      status = statusResponse.data.status;
      process.stdout.write(`  Status: ${status}`);

      if (status === "translating" && statusResponse.data.seconds_remaining) {
        process.stdout.write(` (${statusResponse.data.seconds_remaining}s remaining)`);
      }
      process.stdout.write("\n");

      if (status === "translating" || status === "queued") {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    if (status !== "done") {
      throw new Error(`Translation failed with status: ${status}`);
    }

    console.log("\n3. Downloading translated document...");
    const downloadResponse = await axios.post(
      `${PROXY_URL}/v2/document/${document_id}/result`,
      new URLSearchParams({ document_key }),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        responseType: "arraybuffer",
      },
    );

    const translatedContent = Buffer.from(downloadResponse.data).toString(
      "utf-8",
    );
    console.log("  ✓ Document downloaded");
    console.log("\n  Translated content:");
    console.log("  " + translatedContent.split('\n').join('\n  '));

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  ✓ Test passed!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    rl.close();
  } catch (error) {
    console.error("\n✗ Test failed");
    console.error("Error:", error.response?.data?.message || error.message);
    console.error("\nEnsure:");
    console.error("  1. Proxy is running (npm start or docker-compose up)");
    console.error("  2. config.json has a valid API key");
    console.error("  3. You have a Pro API plan (document translation requires Pro)");
    console.error("  4. API key has sufficient quota\n");
    rl.close();
    process.exit(1);
  }
}

testDocumentTranslation();
