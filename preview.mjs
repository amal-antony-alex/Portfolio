import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("./.vercel/output/", import.meta.url));
const config = JSON.parse(await readFile(join(output, "config.json"), "utf8"));
const headers = config.routes.find(route => route.headers).headers;
const types = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".woff2":"font/woff2", ".webp":"image/webp" };
const files = new Map();
async function index(directory, prefix) {
  for (const entry of await readdir(directory, { withFileTypes:true })) {
    const path = join(directory, entry.name);
    const url = prefix + "/" + entry.name;
    if (entry.isDirectory()) await index(path, url);
    else if (entry.isFile()) files.set(url, path);
  }
}
await index(join(output, "static"), "");
files.set("/", files.get("/index.html"));
const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  for (const [key, value] of Object.entries(headers)) response.setHeader(key, value);
  if (!["GET","HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow:"GET, HEAD" }).end();
    return;
  }
  try {
    const key = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = files.get(key);
    if (!file) { response.writeHead(404).end(); return; }
    const bytes = await readFile(file);
    response.writeHead(200, { "Content-Type":types[extname(file)] || "application/octet-stream",
      "Content-Length":bytes.length, "Cache-Control":"no-store" });
    response.end(request.method === "HEAD" ? undefined : bytes);
  } catch {
    response.writeHead(400).end();
  }
}).listen(port, "127.0.0.1", () => console.log("Local production preview: http://127.0.0.1:" + port));
