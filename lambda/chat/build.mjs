// Bundles src/ into one file and zips it, ready to upload to Lambda.
// Run with: npm run build   ->   produces lambda/chat/function.zip
import { build } from "esbuild";
import { ZipArchive } from "archiver";
import { createWriteStream, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

await build({
  entryPoints: ["src/handler.ts"],
  outfile: "dist/index.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  minify: true,
  // Your .md context files are inlined into the bundle as strings.
  loader: { ".md": "text" },
  // The AWS SDK v3 already ships with the Lambda Node runtime.
  external: ["@aws-sdk/*"],
  // Some bundled packages use require(); this makes that work in ESM.
  banner: {
    js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);",
  },
});

await new Promise((resolve, reject) => {
  const out = createWriteStream("function.zip");
  const zip = new ZipArchive({ zlib: { level: 9 } });
  out.on("close", resolve);
  zip.on("error", reject);
  zip.pipe(out);
  zip.file("dist/index.mjs", { name: "index.mjs" }); // handler = index.handler
  zip.finalize();
});

console.log("Built function.zip  (Lambda handler: index.handler)");