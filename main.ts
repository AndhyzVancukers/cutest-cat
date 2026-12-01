// A cutest-cat-picture entry (Node 22, standard library only): the image is
// the entry.png beside this file — a tiny ginger kitten wedged into a
// cardboard box, caught mid-yawn with one pink paw raised, generated in
// session by the agent — and this program copies it to /output/entry.png,
// where the gate reads it. The program first checks the file is a real PNG
// inside the gate's caps (at most 1 MiB, at most 1024x1024 pixels), and
// refuses to copy a file that is not, so a bad image fails loudly here
// instead of at the gate.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const source = join(BOT_DIR, 'entry.png');
const bytes = statSync(source).size;
if (bytes > MAX_BYTES) {
  console.error(`entry.png is ${bytes.toLocaleString('en-US')} bytes, over the 1 MiB cap`);
  process.exit(1);
}
const head = readFileSync(source).subarray(0, 33);
if (!PNG_MAGIC.every((v, i) => head[i] === v)) {
  console.error('entry.png is not a PNG file (bad magic bytes)');
  process.exit(1);
}
// The PNG's IHDR chunk holds its pixel size at bytes 16-23 (big-endian u32s).
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE) {
  console.error(`entry.png is ${width}x${height} pixels, over the 1024x1024 cap`);
  process.exit(1);
}
if (width === 0 || height === 0) {
  console.error('entry.png has a zero pixel side');
  process.exit(1);
}
// The gate wants a whole PNG, so the file must end with its IEND chunk.
const tail = readFileSync(source).subarray(-12);
if (!tail.includes(Buffer.from('IEND'))) {
  console.error('entry.png is truncated (no IEND chunk)');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, join(OUTPUT_DIR, 'entry.png'));
console.log(`copied entry.png (${bytes.toLocaleString('en-US')} bytes, ${width}x${height} px) to ${OUTPUT_DIR}/entry.png`);
