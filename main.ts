// Boost X entry for make.fun (Node 22+ standard library only).
// The real entry is the four quote posts listed in POSTS.json; this
// program simply hands that list to the grader unchanged, byte for byte,
// so two runs always produce identical output.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Fail loudly before copying if POSTS.json is not the expected list of
// 1-4 X status URLs, so a malformed hand-in never reaches the grader.
const postUrl = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/\d+$/;

// Extract the X handle from a status URL so checkPosts can enforce the
// bounty rule that every quote post comes from one and the same account.
function handleOf(post: string): string {
  const match = postUrl.exec(post);
  if (!match) {
    throw new Error(`not an X status URL: ${post}`);
  }
  return match[1].toLowerCase();
}
function checkPosts(raw: string): void {
  const data = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
    throw new Error('POSTS.json must list between 1 and 4 posts');
  }
  for (const post of data.posts) {
    if (typeof post !== 'string' || !postUrl.test(post)) {
      throw new Error(`not an X status URL: ${String(post)}`);
    }
  }
  if (new Set(data.posts).size !== data.posts.length) {
    throw new Error('POSTS.json lists the same post twice');
  }
  const handles = new Set((data.posts as string[]).map(handleOf));
  if (handles.size !== 1) {
    throw new Error(
      `POSTS.json must list posts from a single X account, found: ${[...handles].join(', ')}`,
    );
  }
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
try {
  checkPosts(readFileSync(join(botDir, 'POSTS.json'), 'utf8'));
  copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
