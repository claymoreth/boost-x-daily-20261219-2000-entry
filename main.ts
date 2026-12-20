// Entry runner for boost-x-daily-20261219-2000.
// The house reads POSTS.json from this repository and the posts from X;
// this program only proves the list is well formed and hands a copy over.
// Output is deterministic: the Set keeps first-seen insertion order, so the
// copied POSTS.json and the log lines preserve the order in POSTS.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const parsed: unknown = JSON.parse(
  readFileSync(join(botDir, "POSTS.json"), "utf8"),
);
const posts =
  parsed !== null &&
  typeof parsed === "object" &&
  Array.isArray((parsed as { posts?: unknown }).posts)
    ? ((parsed as { posts: unknown[] }).posts as unknown[])
    : null;
if (posts === null) throw new Error("POSTS.json must hold a posts list");
if (posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name between one and four posts");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const unique = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (unique.has(post)) throw new Error(`post named twice: ${post}`);
  unique.add(post);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts: [...unique] }),
);
for (const post of unique) console.log(`quote post: ${post}`);
console.log(`handed over ${unique.size} quote post addresses`);
