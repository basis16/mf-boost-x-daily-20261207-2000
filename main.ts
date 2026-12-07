import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const src = join(botDir, "POSTS.json");
const dest = join(outputDir, "POSTS.json");

try {
  if (!existsSync(src)) {
    throw new Error(`POSTS.json not found at ${src}`);
  }
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(src, dest);
  console.log(`Copied ${src} -> ${dest}`);
} catch (err) {
  console.error(`main.ts failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
