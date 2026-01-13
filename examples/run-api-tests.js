#!/usr/bin/env node

/**
 * API test runner - runs all API tests in sequence
 * WARNING: These tests hit the DeepL API and count against your quota
 */

const { spawn } = require("child_process");
const path = require("path");

const tests = ["test-api.js", "test-document.js"];

let currentTest = 0;

function runNextTest() {
  if (currentTest >= tests.length) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  ✓ All API tests completed!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    process.exit(0);
  }

  const testFile = tests[currentTest];
  const testPath = path.join(__dirname, testFile);

  if (currentTest > 0) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  }

  const child = spawn("node", [testPath], {
    stdio: "inherit",
  });

  child.on("exit", (code) => {
    if (code !== 0) {
      console.error(`\n✗ API test failed: ${testFile}`);
      process.exit(1);
    }
    currentTest++;
    runNextTest();
  });
}

runNextTest();
