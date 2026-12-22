// Leave blank at a domain root. GitHub Actions supplies this from configure-pages.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
if (basePath && !/^\/[a-zA-Z0-9._-]+$/.test(basePath))
  throw new Error("Use /repository-name or an empty base path.");
export default {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false,
};
