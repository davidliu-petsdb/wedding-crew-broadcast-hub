import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#FDFBFA"/>
  <circle cx="256" cy="256" r="168" fill="#F7E7E9"/>
  <circle cx="256" cy="256" r="148" fill="none" stroke="#C8A97E" stroke-width="10"/>
  <rect x="156" y="188" width="200" height="140" rx="18" fill="#D4A5A5"/>
  <path d="M156 214 L256 286 L356 214" fill="none" stroke="#FDFBFA" stroke-width="12" stroke-linejoin="round"/>
  <circle cx="256" cy="248" r="16" fill="#C8A97E"/>
</svg>`;

const outDir = path.join(process.cwd(), "public", "icons");
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "icon.svg"), svg);

const sizes = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-32.png", 32],
];

for (const [name, size] of sizes) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(outDir, name));
}

await sharp(Buffer.from(svg)).resize(32, 32).png().toFile(path.join(process.cwd(), "public", "favicon.ico"));
console.log("Generated PWA icons");
