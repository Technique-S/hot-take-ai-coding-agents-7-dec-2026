import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ENTRY_TEXT, codePoints } from "./hot_take.ts";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT = join(OUTPUT_DIR, "entry.txt");

// The gate wants 1..199 Unicode code points, one line, not only white space.
function validate(text: string): string {
  if (typeof text !== "string") throw new Error("entry is not text");
  const n = codePoints(text);
  if (n < 1 || n > 199) throw new Error("entry is outside 1..199 code points: " + n);
  if (!/\S/.test(text)) throw new Error("entry is only whitespace");
  if (/[\r\n\u2028\u2029]/.test(text)) throw new Error("entry must be a single line");
  if (text !== text.trim()) throw new Error("entry has leading or trailing white space");
  return text;
}

function main(): void {
  const text = validate(ENTRY_TEXT);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT, text, "utf8");
  // Read it back so a silent write failure cannot pass as a valid entry.
  const back = readFileSync(OUTPUT, "utf8");
  if (back !== text) throw new Error("entry.txt read-back did not match what was written");
  const digest = createHash("sha256").update(text).digest("hex").slice(0, 16);
  console.log("wrote entry.txt (" + codePoints(back) + " code points, sha256 " + digest + ")");
}

main();
