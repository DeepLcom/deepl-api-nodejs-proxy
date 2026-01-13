#!/usr/bin/env node

/**
 * Docker healthcheck script
 * Reads port from config.json and checks /health endpoint
 */

const http = require("http");
const { getPort } = require("../lib/config");

const port = getPort();

http
  .get(`http://localhost:${port}/health`, (res) => {
    process.exit(res.statusCode === 200 ? 0 : 1);
  })
  .on("error", () => {
    process.exit(1);
  });
