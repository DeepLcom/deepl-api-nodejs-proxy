const { version } = require("../package.json");
const { createTimeoutSignal } = require("./utils");

const startTime = Date.now();
const HEALTH_CHECK_TIMEOUT = 5000;

async function healthCheck(req, res, deeplApiKey, baseUrl) {
  const uptime = Math.floor((Date.now() - startTime) / 1000);

  let connectivity = "unknown";
  try {
    const response = await fetch(`${baseUrl}/v2/languages`, {
      headers: {
        Authorization: `DeepL-Auth-Key ${deeplApiKey}`,
      },
      signal: createTimeoutSignal(HEALTH_CHECK_TIMEOUT),
    });
    connectivity = response.ok ? "ok" : "error";
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] Health check DeepL API error:`,
      error.message,
    );
    connectivity = "error";
  }

  res.json({
    status: "ok",
    version: version,
    uptime: uptime,
    deepl_api: connectivity,
  });
}

module.exports = { healthCheck };
