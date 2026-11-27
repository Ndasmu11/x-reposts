// makefun-x-reposts-02 entry: hand the gate the post list it reads.
//
// The entry is the four posts on X, not this file. The program has one job: take POSTS.json from the
// bot directory and put it at /output/POSTS.json, where the house reads it. Nothing written here
// about the posts is scored, so the file stays a copy and a check rather than a parser or a builder.
//
// The copy is checked, not trusted: an empty list, a duplicate, a non-post address or a list longer
// than the gate's 15 is a silent refusal on the site, so it fails here first with the reason.
//
// Outside the grader's container:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BOT_DIR = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot');
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const MAX_POSTS = 15;

/** X's own forms of one post address, all of which the house reads past to the id. */
const POST_URL = /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,25})(?:\/i\/web\/status\/\d+)?(?:[?#].*)?$/;

/** Why a post list is not one the gate takes, or null. */
function listIssue(raw: string): string | null {
  let posts: unknown;
  try {
    posts = (JSON.parse(raw) as { posts?: unknown }).posts;
  } catch {
    return 'POSTS.json is not JSON';
  }
  if (!Array.isArray(posts) || posts.some((p) => typeof p !== 'string')) return 'POSTS.json needs a posts array of strings, the list form even for one post';
  if (posts.length < 1) return 'POSTS.json names no post';
  if (posts.length > MAX_POSTS) return `POSTS.json names ${posts.length} posts, the gate takes ${MAX_POSTS}`;

  const handles = new Set<string>();
  const ids = new Set<string>();
  for (const url of posts as string[]) {
    const m = POST_URL.exec(url);
    if (m === null) return `${url}: not a post address the gate reads`;
    handles.add(m[1]!.toLowerCase());
    if (ids.has(m[2]!)) return `post ${m[2]} is named twice`;
    ids.add(m[2]!);
  }
  // One account for the whole entry: mixed handles are refused by the gate, and by this.
  if (handles.size > 1) return `posts come from ${handles.size} accounts (${[...handles].join(', ')}), the entry is one account`;
  return null;
}

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const issue = listIssue(raw);
if (issue !== null) {
  process.stderr.write(`POSTS.json: ${issue}\n`);
  process.exit(1);
}

// Written as parsed, so a stray comment or byte-order mark cannot reach the house.
const { posts } = JSON.parse(raw) as { posts: string[] };
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), `${JSON.stringify({ posts })}\n`);
copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.copy.json'));
process.stdout.write(`POSTS.json: ${posts.length} post${posts.length === 1 ? '' : 's'} from one account, written to ${join(OUTPUT_DIR, 'POSTS.json')}\n`);
