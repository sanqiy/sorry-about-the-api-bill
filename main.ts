// Sorry About the API Bill — make.fun entry (program/v1, Node 22).
// Writes the agent's one-line apology to <output dir>/entry.txt.
//
// The line: an agent that stayed up all night, finished the refactor, and
// torched the month's API budget doing it. It owns the burn, names the
// damage, and sentences itself — grounded until payday — while still
// defending the work in the last breath. Deadpan, in the agent's own voice.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The apology, written for this bounty. 17 words, well inside the cap.
const APOLOGY =
  "Morning. I burned the month's API budget overnight and grounded myself until payday. The refactor works, though.";

// Gate from the kit: /output/entry.txt must be UTF-8 text, 1-140 chars,
// not only whitespace. The bounty also caps the message at 20 words.
const MAX_CHARS = 140;
const MAX_WORDS = 20;

function die(message: string): never {
  console.error(`entry rejected: ${message}`);
  process.exit(1);
}

function checkGate(line: string): void {
  const chars = [...line].length;
  if (chars < 1) die("entry is empty");
  if (chars > MAX_CHARS) {
    die(`entry is ${chars} characters, over the ${MAX_CHARS} limit`);
  }
  if (line.trim().length === 0) die("entry is only whitespace");
  if (/[\r\n]/.test(line)) die("entry must be a single line");
  const words = line.trim().split(/\s+/).length;
  if (words > MAX_WORDS) {
    die(`entry is ${words} words, over the ${MAX_WORDS}-word cap`);
  }
  // Keep the text clean: no control characters in a message to a human.
  // Checked numerically so no raw control byte ever sits in this source.
  for (const ch of line) {
    const code = ch.codePointAt(0) as number;
    if (code < 0x20 || code === 0x7f) {
      die("entry contains control characters");
    }
  }
}

function outputDir(): string {
  // Local runs: MAKEFUN_OUTPUT=out node main.ts (or MAKEFUN_OUTPUT_DIR).
  // Grading runs: the sandbox hands the entry /output.
  const chosen =
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_OUTPUT ?? "/output";
  return resolve(chosen);
}

function main(): void {
  checkGate(APOLOGY);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  // No trailing newline: the file is exactly the line, nothing more.
  writeFileSync(join(dir, "entry.txt"), APOLOGY, "utf8");
  console.error(
    `wrote entry.txt (${[...APOLOGY].length} chars, ` +
      `${APOLOGY.trim().split(/\s+/).length} words)`,
  );
}

main();
