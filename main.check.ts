// One runnable check for main.ts: node main.check.ts
// Feeds the copy list good and bad shapes and asserts the bad ones are refused.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let failed = 0;
const ok = (name: string, cond: boolean): void => {
  if (cond) return console.log(`ok   ${name}`);
  failed++;
  console.error(`FAIL ${name}`);
};

const dir = mkdtempSync(join(tmpdir(), 'posts-'));
const out = join(dir, 'out');
mkdirSync(out, { recursive: true });

/** Run main.ts against a POSTS.json body; true when it exits 0. */
function run(body: string): boolean {
  writeFileSync(join(dir, 'POSTS.json'), body);
  try {
    execFileSync('node', [new URL('./main.ts', import.meta.url).pathname], {
      env: { ...process.env, MAKEFUN_BOT_DIR: dir, MAKEFUN_OUTPUT_DIR: out },
      stdio: 'pipe',
    });
    return true;
  } catch {
    return false;
  }
}

const a = 'https://x.com/loserius5/status/2126000000000000001';
const b = 'https://x.com/loserius5/status/2126000000000000002';

ok('one good post passes', run(JSON.stringify({ posts: [a] })));
ok('the copy carries the id', readFileSync(join(out, 'POSTS.json'), 'utf8').includes('2126000000000000001'));
ok('twitter.com form passes', run(JSON.stringify({ posts: [a.replace('x.com', 'twitter.com')] })));
ok('a query after the id still passes', run(JSON.stringify({ posts: [a + '?s=20'] })));
ok('an empty list fails', !run(JSON.stringify({ posts: [] })));
ok('the url-object form fails', !run(JSON.stringify({ posts: [{ url: a }] })));
ok('two accounts fail', !run(JSON.stringify({ posts: [a, b.replace('loserius5', 'someone_else')] })));
ok('a repeat fails', !run(JSON.stringify({ posts: [a, a.replace('x.com', 'twitter.com')] })));
ok('not a post address fails', !run(JSON.stringify({ posts: ['https://x.com/loserius5'] })));
ok('over 15 fails', !run(JSON.stringify({ posts: Array.from({ length: 16 }, (_, i) => `https://x.com/loserius5/status/212600000000000${String(1000 + i)}`) })));
ok('broken JSON fails', !run('{'));

console.log(failed === 0 ? 'main: all checks pass' : `main: ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
