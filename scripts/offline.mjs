// Build the same client components as a self-contained HTML demo. No server or CDN.
import fs from "node:fs";
import { build } from "esbuild";
const images = Object.fromEntries(
  fs
    .readdirSync("public/images")
    .map((file) => [
      file,
      "data:image/" +
        (file.endsWith("svg") ? "svg+xml" : "webp") +
        ";base64," +
        fs.readFileSync("public/images/" + file, "base64"),
    ]),
);
const output = await build({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import React from 'react'; import Handbook from './components/Handbook';createRoot(document.getElementById('app')).render(React.createElement(Handbook));",
    resolveDir: process.cwd(),
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_BASE_PATH": '""',
    "process.env.NEXT_PUBLIC_OFFLINE": '"true"',
  },
  bundle: true,
  write: false,
  minify: true,
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  legalComments: "inline",
});
const fonts = [
  [
    "Sora Variable",
    "@fontsource-variable/sora/files/sora-latin-wght-normal",
    "100 800",
  ],
  [
    "Inter Variable",
    "@fontsource-variable/inter/files/inter-latin-wght-normal",
    "100 900",
  ],
  [
    "JetBrains Mono",
    "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal",
    "400",
  ],
]
  .map(
    ([name, path, w]) =>
      "@font-face{font-family:'" +
      name +
      "';src:url(data:font/woff2;base64," +
      fs.readFileSync("node_modules/" + path + ".woff2", "base64") +
      ") format('woff2');font-weight:" +
      w +
      "}",
  )
  .join("");
const notices = fs
  .readFileSync("public/third-party-notices.txt", "utf8")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");
const css = fs.readFileSync("app/globals.css", "utf8");
const script = output.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
fs.mkdirSync("offline", { recursive: true });
fs.writeFileSync(
  "offline/index.html",
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Salesforce Coding Guidelines | CloudKaptan</title><style>' +
    fonts +
    css +
    '</style></head><body><pre hidden id="third-party-notices">' +
    notices +
    '</pre><div id="app"></div><script>window.__demoImages=' +
    JSON.stringify(images) +
    ";" +
    script +
    "</script></body></html>",
);
