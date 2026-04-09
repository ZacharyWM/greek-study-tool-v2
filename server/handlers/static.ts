import fs from "fs";
import path from "path";
import type { FastifyReply, FastifyRequest } from "fastify";

const clientDist = path.resolve(__dirname, "../../client/dist");
const mimeTypes: Record<string, string> = {
  ".css": "text/css", ".gif": "image/gif", ".html": "text/html", ".ico": "image/x-icon",
  ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".js": "application/javascript",
  ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".woff2": "font/woff2",
};

function getContentType(filePath: string): string {
  return mimeTypes[path.extname(filePath)] ?? "application/octet-stream";
}

async function serve(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const pathname = request.url.split("?")[0];
  if (pathname.startsWith("/api")) {
    await reply.code(404).send();
    return;
  }

  const safePath = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const resolved = path.resolve(clientDist, safePath);
  if (!resolved.startsWith(clientDist)) {
    await reply.code(403).send();
    return;
  }

  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    await reply.type(getContentType(resolved)).send(fs.createReadStream(resolved));
    return;
  }

  const indexPath = path.join(clientDist, "index.html");
  if (fs.existsSync(indexPath)) {
    await reply.type("text/html").send(fs.createReadStream(indexPath));
    return;
  }

  await reply.code(503).type("text/html").send("<html><body><h1>Client not built</h1><p>Run <code>npm run build:client</code> then restart the server.</p></body></html>");
}

export default { serve };
