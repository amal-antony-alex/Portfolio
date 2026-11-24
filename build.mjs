import { build, context } from "esbuild";
import { copyFile, cp, mkdir, realpath, rm } from "node:fs/promises";

import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = await realpath(fileURLToPath(new URL(".", import.meta.url)));
process.chdir(root);

async function cleanOutput(relativePath) {
  const target = resolve(root, relativePath);
  const existing = await realpath(target).catch(error => {
    if (error.code === "ENOENT") return target;
    throw error;
  });
  if (existing !== target) throw new Error("Unexpected output location: " + existing);
  await rm(target, { recursive: true, force: true });
}

const options = {
  entryPoints: ["src/main.tsx"],
  outfile: "dist/scene.js",
  bundle: true,
  jsx: "automatic",
  format: "esm",
  minify: true,
  alias: {
    "@designcodeio/threeui/style.css": "./src/shaders/threeui.css",
    "@designcodeio/threeui": "./src/shaders/landing-pages/LandingPages.tsx"
  },
  plugins: [{
    name: "threeui-catalog",
    setup(builder) {
      // Kage shares a catalog module with pages outside its registered bundle.
      // Allow tree shaking to discard those pages and their unused imports.
      builder.onResolve({ filter: /^(\.\.\/|\.\/sandboxedPageDocument$)/ }, args => {
        if (args.importer.endsWith("LandingPages.tsx")) {
          return { path: args.path, external: true, sideEffects: false };
        }
      });
    }
  }]
};

await cleanOutput("dist");
await mkdir("dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
await cp("public", "dist", { recursive: true });
if (process.argv.includes("--serve")) {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: "dist", host: "127.0.0.1", port: 5173 });
  console.log(`http://127.0.0.1:${port}/`);
} else {
  await build(options);
}

if (process.argv.includes("--vercel-output")) {
  await cleanOutput(".vercel/output");
  await cp("dist", ".vercel/output/static", { recursive:true });
  const { readFile, writeFile } = await import("node:fs/promises");
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
  await writeFile(".vercel/output/config.json", JSON.stringify({
    version:3, routes:[{ src:"/.*", headers, continue:true }, { handle:"filesystem" }]
  }, null, 2));
}
