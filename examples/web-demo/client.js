/**
 * Simple translation function using the proxy server
 */

const proxyPort = window.PROXY_PORT || 3000;

// Update status message
document.getElementById("proxy-status").textContent =
  `Make sure the proxy server is running on http://localhost:${proxyPort}`;

async function translateText() {
  const text = document.getElementById("text").value;
  const sourceLang = document.getElementById("sourceLang").value;
  const targetLang = document.getElementById("targetLang").value;

  if (!text.trim()) {
    document.getElementById("result").textContent =
      "Please enter some text to translate";
    return;
  }

  try {
    const response = await fetch(`http://localhost:${proxyPort}/v2/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: [text],
        source_lang: sourceLang,
        target_lang: targetLang,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    document.getElementById("result").textContent = data.translations[0].text;
  } catch (error) {
    console.error("Translation error:", error);
    document.getElementById("result").textContent = `Error: ${error.message}`;
  }
}
