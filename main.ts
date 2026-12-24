import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Blank = space (0x20) or tab (0x09) only; line end = LF (0x0A) only.
// Every other byte is ordinary text. UTF-8 multibyte sequences never
// contain bytes below 0x80, so squeezing the raw bytes preserves all
// other characters (NBSP, Unicode spaces, BOM, VT/FF, U+2028, ...)
// exactly. Output is never longer than input, so compact in place.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;
let w = 0;
let i = 0;
// st: 0 = at line start (no content yet), 1 = in content,
//     2 = blank run seen after content (one space owed if content follows)
let st = 0;
while (i < n) {
  const b = buf[i];
  if (b > 32) {
    // stretch of ordinary bytes (all letters, digits, punctuation, UTF-8)
    if (st === 2) buf[w++] = 32;
    if (w === i) {
      // nothing removed yet on this stretch: scan only, already in place
      do i++; while (i < n && buf[i] > 32);
      w = i;
    } else {
      do buf[w++] = buf[i++]; while (i < n && buf[i] > 32);
    }
    st = 1;
  } else if (b === 32 || b === 9) {
    if (st === 1) st = 2;
    do i++; while (i < n && (buf[i] === 32 || buf[i] === 9));
  } else if (b === 10) {
    do { buf[w++] = 10; i++; } while (i < n && buf[i] === 10);
    st = 0;
  } else {
    // other control bytes (VT, FF, ...) are ordinary text
    if (st === 2) buf[w++] = 32;
    buf[w++] = b;
    i++;
    st = 1;
  }
}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', buf.subarray(0, w));
