import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";

const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const html = fs.readFileSync("out/index.html", "utf8");
const paths = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)(?:\?[^"]*)?"/g)].map(
  (m) => m[1],
);
assert(paths.length > 0, "Expected exported assets");
for (const url of paths) {
  assert(url.startsWith(base + "/"), "Wrong path prefix " + url);
  const target = path.join("out", url.slice(base.length));
  assert(fs.existsSync(target), "Missing exported asset " + target);
}
for (const f of fs.readdirSync("out", { recursive: true })) {
  assert(
    !/\.(docx?|pdf|env|map|xlsx?|pptx?|pem|key|zip)$/i.test(f),
    "Unexpected file in public export: " + f,
  );
}
assert(html.includes("Salesforce Coding"));
console.log(
  "Verified " + paths.length + " asset paths under " + (base || "/") + ".",
);
