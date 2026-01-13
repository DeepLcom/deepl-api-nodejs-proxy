#!/usr/bin/env node
/**
 * Outputs the configured port from config.json
 * Used by Docker npm scripts
 */
const { getPort } = require("../lib/config");
process.stdout.write(getPort().toString());
