import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const src = join(botDir, "POSTS.json");
const dest = join(outputDir, "POSTS.json");

try {
  if (!existsSync(src)) {
    throw new Error(`POSTS.json not found at ${src}`);
  }
  // Validate POSTS.json before copying: it must be an object with a
  // "posts" array of 1 to 4 strings, each an x.com / twitter.com URL.
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(src, "utf8"));
  } catch {
    throw new Error(`POSTS.json at ${src} is not valid JSON`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`POSTS.json at ${src} must be a JSON object with a "posts" array`);
  }
  const posts = (parsed as Record<string, unknown>).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json at ${src} must contain a "posts" array of 1 to 4 entries`);
  }
  for (const [i, post] of posts.entries()) {
    if (
      typeof post !== "string" ||
      (!post.startsWith("https://x.com/") && !post.startsWith("https://twitter.com/"))
    ) {
      throw new Error(
        `POSTS.json at ${src}: posts[${i}] must be a string starting with https://x.com/ or https://twitter.com/`,
      );
    }
  }
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(src, dest);
  console.log(`Copied ${src} -> ${dest}`);
} catch (err) {
  const detail = err instanceof Error ? err.message : String(err);
  console.error(`main.ts failed: ${detail}`);
  console.error(`  source: ${src}`);
  console.error(`  destination: ${dest}`);
  console.error(
    `  hint: check that POSTS.json exists at ${src} and is valid JSON with a "posts" array of 1 to 4 x.com / twitter.com URLs`,
  );
  process.exit(1);
}
