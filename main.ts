// Longest palindromic substring length, one answer per input line.
//
// The scan runs twice over the code points of a line: once for
// palindromes centred on a character (odd length) and once for
// palindromes centred between two characters (even length). Each pass
// remembers the palindrome that reaches furthest right; a centre inside
// that span inherits a proven radius from its mirror image, so the total
// work per line stays linear even for long runs of one repeated character.

const fs = require("fs");

type Units = string[];

// Best length for one centre parity. `even` selects centres that sit
// between units[i - 1] and units[i]; otherwise the centre is units[i].
function scanParity(units: Units, even: boolean): number {
  const n = units.length;
  const reach = new Array<number>(n).fill(0);
  // Longest length this parity could ever report for n units; reaching
  // it ends the pass early instead of scanning the remaining centres.
  const ceiling = n % 2 === (even ? 0 : 1) ? n : n - 1;
  let spanLeft = 0;
  let spanRight = -1;
  let best = 0;

  for (let i = 0; i < n; i++) {
    let k: number;
    if (i > spanRight) {
      k = even ? 0 : 1;
    } else {
      const mirror = spanLeft + spanRight - i + (even ? 1 : 0);
      k = Math.min(reach[mirror], spanRight - i + 1);
    }
    const back = even ? 1 : 0;
    while (
      i - k - back >= 0 &&
      i + k < n &&
      units[i - k - back] === units[i + k]
    ) {
      k++;
    }
    reach[i] = k;
    if (i + k - 1 > spanRight) {
      spanLeft = i - k + (even ? 0 : 1);
      spanRight = i + k - 1;
    }
    const length = even ? 2 * k : 2 * k - 1;
    if (length > best) best = length;
    if (best >= ceiling) break;
  }
  return best;
}

function answerFor(line: string): number {
  const units = Array.from(line);
  if (units.length === 0) return 0;
  const oddBest = scanParity(units, false);
  if (oddBest === units.length) return oddBest;
  return Math.max(oddBest, scanParity(units, true));
}

function splitLines(raw: string): string[] {
  if (raw === "") return [];
  // Drop exactly one trailing newline: it terminates the last line
  // rather than starting an extra empty one. Any further blank lines
  // are real input lines and must each answer 0.
  const body = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  return body.split("\n").map((line) => line.replace(/\r$/, ""));
}

const answers = splitLines(fs.readFileSync(0, "utf8")).map(answerFor);
if (answers.length > 0) {
  process.stdout.write(answers.join("\n") + "\n");
}
