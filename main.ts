const fs = require("fs");

// Manacher's algorithm: O(n) per line, so lines of several thousand
// characters (including all-same-character worst cases) stay fast.
// Works on code points so astral characters count as one character.
function longestPalindromeLength(line: string): number {
  const chars = Array.from(line);
  if (chars.length === 0) return 0;
  const t: (string | null)[] = [null];
  for (const ch of chars) t.push(ch, null);
  const radius = new Array<number>(t.length).fill(0);
  let center = 0;
  let right = 0;
  let best = 0;
  for (let i = 0; i < t.length; i++) {
    let r = i < right ? Math.min(radius[2 * center - i], right - i) : 0;
    while (i - r - 1 >= 0 && i + r + 1 < t.length && t[i - r - 1] === t[i + r + 1]) r++;
    radius[i] = r;
    if (i + r > right) {
      center = i;
      right = i + r;
    }
    if (r > best) best = r;
  }
  return best;
}

const input: string = fs.readFileSync(0, "utf8");
if (input.length > 0) {
  const lines = input.split(/\r?\n/);
  if (lines[lines.length - 1] === "") lines.pop();
  process.stdout.write(lines.map(longestPalindromeLength).join("\n") + "\n");
}
