/**
 * Simple web server for the translation demo
 *
 * Usage: node server.js
 * Then open http://localhost:8080
 */

const express = require("express");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const { getPort } = require("../../lib/config");

const proxyPort = getPort();

const app = express();
const PORT = 8080;

// Serve index.html with injected proxy port
app.get(["/", "/index.html"], (req, res) => {
  const htmlPath = path.join(__dirname, "index.html");
  let html = fs.readFileSync(htmlPath, "utf8");

  // Inject the proxy port as a global variable
  html = html.replace(
    '  <script src="client.js"></script>',
    `  <script>window.PROXY_PORT = ${proxyPort};</script>\n  <script src="client.js"></script>`
  );

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

// Serve other static files
app.use(express.static(__dirname));

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept",
  );
  next();
});

app.listen(PORT, () => {
  console.log(`Demo server running at http://localhost:${PORT}`);
  console.log(`Configured to use proxy at http://localhost:${proxyPort}`);
  console.log("Make sure the proxy server is also running (npm start)\n");

  // Open browser automatically
  const url = `http://localhost:${PORT}`;
  const openCommand = process.platform === "darwin" ? "open" :
                      process.platform === "win32" ? "start" : "xdg-open";
  exec(`${openCommand} ${url}`, (err) => {
    if (err) console.log("Could not open browser automatically");
  });
});
