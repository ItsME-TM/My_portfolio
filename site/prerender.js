// Puts the page's text into index.html, so it shows before the scripts load and search engines can read it.
import { readFile, writeFile, rm } from "node:fs/promises";
import { build } from "vite";

await build({ logLevel: "warn", build: { ssr: "src/server.jsx", outDir: ".ssr", emptyOutDir: true } });
const { render } = await import("./.ssr/server.js");
const file = new URL("../index.html", import.meta.url);
const html = await readFile(file, "utf8");
await writeFile(file, html.replace("<!--app-->", () => render().replaceAll('"/assets/', '"./assets/')));
await rm(new URL(".ssr", import.meta.url), { recursive: true });
