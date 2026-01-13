const express = require("express");
const multer = require("multer");
const { createProxyMiddleware } = require("http-proxy-middleware");
const { createTimeoutSignal } = require("./utils");

const REQUEST_TIMEOUT_MS = 30000; // 30 seconds
const MAX_FILE_SIZE_MB = 10;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_MB * 1024 * 1024,
  },
});

async function handleDocumentUpload(req, res, apiKey, baseUrl, next) {
  try {
    const formData = new FormData();
    const fileBlob = new Blob([req.file.buffer], {
      type: req.file.mimetype || "text/plain",
    });
    formData.append("file", fileBlob, req.file.originalname);

    const params = [
      "source_lang",
      "target_lang",
      "glossary_id",
      "output_format",
      "formality",
    ];
    params.forEach((param) => {
      if (req.body[param]) {
        formData.append(param, req.body[param]);
      }
    });

    const response = await fetch(`${baseUrl}/v2/document`, {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
      },
      body: formData,
      signal: createTimeoutSignal(REQUEST_TIMEOUT_MS),
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Document upload error:`, {
      error: error.message,
      file: req.file?.originalname,
      size: req.file?.size,
    });
    next(error);
  }
}

async function handleDocumentStatus(req, res, apiKey, baseUrl, next) {
  try {
    const response = await fetch(
      `${baseUrl}/v2/document/${req.params.documentId}`,
      {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${apiKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          document_key: req.body.document_key,
        }),
        signal: createTimeoutSignal(REQUEST_TIMEOUT_MS),
      },
    );

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Document status error:`, {
      error: error.message,
      documentId: req.params.documentId,
    });
    next(error);
  }
}

async function handleDocumentDownload(req, res, apiKey, baseUrl, next) {
  try {
    const response = await fetch(
      `${baseUrl}/v2/document/${req.params.documentId}/result`,
      {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${apiKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          document_key: req.body.document_key,
        }),
        signal: createTimeoutSignal(REQUEST_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      return res.status(response.status).json(error);
    }

    const contentType = response.headers.get("content-type");
    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    const contentDisposition = response.headers.get("content-disposition");
    if (contentDisposition) {
      res.setHeader("Content-Disposition", contentDisposition);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Document download error:`, {
      error: error.message,
      documentId: req.params.documentId,
    });
    next(error);
  }
}

function createDeeplProxy(apiKey, baseUrl) {
  return createProxyMiddleware({
    target: baseUrl,
    changeOrigin: true,
    proxyTimeout: REQUEST_TIMEOUT_MS,
    timeout: REQUEST_TIMEOUT_MS,
    on: {
      proxyReq: (proxyReq, req) => {
        proxyReq.setHeader("Authorization", `DeepL-Auth-Key ${apiKey}`);
      },
      proxyRes: (proxyRes, req) => {
        console.log(
          `[${new Date().toISOString()}] ${req.method} ${req.url} ${proxyRes.statusCode}`,
        );
      },
      error: (err, req, res) => {
        console.error(`[${new Date().toISOString()}] Proxy error:`, {
          error: err.message,
          method: req.method,
          url: req.url,
        });
        if (!res.headersSent) {
          res.status(502).json({
            error: {
              message: "Proxy error communicating with DeepL API",
              status: 502,
            },
          });
        }
      },
    },
  });
}

module.exports = {
  handleDocumentUpload,
  handleDocumentStatus,
  handleDocumentDownload,
  createDeeplProxy,
  upload,
};
