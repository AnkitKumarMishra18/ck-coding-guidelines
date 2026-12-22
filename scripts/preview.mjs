import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const port = Number(process.env.PORT || 4173);
const root = fs.realpathSync("out");
const base =
  fs
    .readFileSync("out/index.html", "utf8")
    .match(/src="([^"]*)\/images\/cloudkaptan.svg"/)?.[1] || "";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".json": "application/json",
  ".txt": "text/plain",
};
http
  .createServer((req, res) => {
    try {
      const pathname = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      if (base && (pathname === "/" || pathname === base)) {
        res.writeHead(302, { Location: base + "/" });
        res.end();
        return;
      }
      if (!pathname.startsWith(base + "/")) throw new Error();
      const resolved = fs.realpathSync(
        path.join(
          root,
          pathname.slice(base.length),
          pathname.endsWith("/") ? "index.html" : "",
        ),
      );
      if (
        !resolved.startsWith(root + path.sep) ||
        !fs.statSync(resolved).isFile()
      )
        throw new Error();
      res.writeHead(200, {
        "Content-Type":
          mime[path.extname(resolved)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      fs.createReadStream(resolved).pipe(res);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("Preview at http://127.0.0.1:" + port + base + "/"),
  );
