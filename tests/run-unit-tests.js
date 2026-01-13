#!/usr/bin/env node

/**
 * Unit test runner - runs all unit tests in sequence
 * These tests do not hit the DeepL API
 */

const { spawn } = require("child_process");
const path = require("path");

// Pure unit tests - no server required
const tests = [
  "config.test.js",
  "error-handler.test.js",
];

let currentTest = 0;

function runNextTest() {
  if (currentTest >= tests.length) {
    console.log("\n✓ All unit tests passed");
    process.exit(0);
  }

  const testFile = tests[currentTest];
  const testPath = path.join(__dirname, testFile);

  const child = spawn("node", [testPath], {
    stdio: ["inherit", "inherit", "pipe"], // Suppress stderr
  });

  child.on("exit", (code) => {
    if (code !== 0) {
      console.error(`\n✗ Test failed: ${testFile}`);
      process.exit(1);
    }
    currentTest++;
    runNextTest();
  });
}

runNextTest();
