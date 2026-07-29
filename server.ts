import express from "express";
import path from "path";
import { spawn } from "child_process";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const FASTAPI_PORT = 8001;

  console.log(`Starting Python FastAPI backend on port ${FASTAPI_PORT}...`);
  const pythonProcess = spawn("python3", ["-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", String(FASTAPI_PORT)], {
    stdio: "inherit",
  });

  pythonProcess.on("error", (err) => {
    console.error("Failed to start FastAPI process:", err);
  });

  // Reverse proxy API and OpenAPI docs to FastAPI backend
  app.use(async (req, res, next) => {
    if (
      req.path.startsWith("/api") ||
      req.path.startsWith("/docs") ||
      req.path.startsWith("/openapi.json") ||
      req.path.startsWith("/redoc")
    ) {
      const targetUrl = `http://127.0.0.1:${FASTAPI_PORT}${req.originalUrl}`;
      try {
        const headers = { ...req.headers } as Record<string, string>;
        const hopByHopHeaders = [
          "host",
          "connection",
          "keep-alive",
          "proxy-authenticate",
          "proxy-authorization",
          "te",
          "trailer",
          "transfer-encoding",
          "upgrade",
          "content-length",
        ];
        hopByHopHeaders.forEach((h) => delete headers[h]);

        const fetchOptions: RequestInit = {
          method: req.method,
          headers: headers,
        };

        if (["POST", "PUT", "PATCH"].includes(req.method)) {
          const bodyChunks: Buffer[] = [];
          req.on("data", (chunk) => bodyChunks.push(chunk));
          await new Promise((resolve) => req.on("end", resolve));
          fetchOptions.body = Buffer.concat(bodyChunks);
        }

        const response = await fetch(targetUrl, fetchOptions);
        res.status(response.status);
        response.headers.forEach((value, key) => {
          if (key.toLowerCase() !== "transfer-encoding") {
            res.setHeader(key, value);
          }
        });

        const arrayBuffer = await response.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
      } catch (err) {
        console.error("Proxy error to FastAPI backend:", err);
        res.status(502).json({
          error_code: "BAD_GATEWAY",
          message: "FastAPI backend unreachable",
          detail: String(err),
        });
      }
      return;
    }
    next();
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
