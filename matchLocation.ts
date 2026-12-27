// Finds which place or stop the user means, even with spelling mistakes or without č, ć, š, ž and đ.

export type LocationOption = { value: string; label: string };

// Writes similar sounds the same way, so "Bash charshiya" and "Baščaršija" look almost equal.
function simplify(text: string) {
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD') // splits č into c and its accent
    .replace(/[^a-z0-9]/g, '') // removes accents, spaces and punctuation
    .replace(/a[iy]/g, 'e') // "say" sounds like "se"
    .replace(/sh/g, 's')
    .replace(/tch|ch|ts/g, 'c')
    .replace(/zh/g, 'z')
    .replace(/w/g, 'v')
    .replace(/[jy]/g, 'i')
    .replace(/(.)\1+/g, '$1'); // "ii" becomes "i"
}

function letterPairs(text: string) {
  return Array.from({ length: text.length - 1 }, (_, i) => text.slice(i, i + 2));
}

// Compares two texts by the letter pairs they share. 1 means equal and 0 means nothing in common.
function similarity(a: string, b: string) {
  if (a === b) return 1;
  if (b.length >= 4 && a.includes(b)) return 0.95; // "take me to Sebilj" contains "Sebilj"

  const pairsA = letterPairs(a);
  const pairsB = letterPairs(b);
  const total = pairsA.length + pairsB.length;
  let shared = 0;
  for (const pair of pairsA) {
    const position = pairsB.indexOf(pair);
    if (position === -1) continue;
    shared += 1;
    pairsB.splice(position, 1); // each pair counts only once
  }
  return total === 0 ? 0 : (2 * shared) / total;
}

// "Vijećnica (City Hall)" can be called by its full name, "Vijećnica" or "City Hall".
function namesFor(option: LocationOption) {
  if (option.value === 'me') return [option.label, 'my location', 'current location', 'where I am', 'here'];
  return [option.label, ...option.label.split(/[(),]/), option.label.replace(/ stop$/, '')].filter((name) => name.trim());
}

export function matchLocation(typed: string, options: LocationOption[]): LocationOption | null {
  let best: LocationOption | null = null;
  let bestScore = 0.5; // anything less similar than this is not a match

  for (const option of options) {
    for (const name of namesFor(option)) {
      const score = similarity(simplify(typed), simplify(name));
      if (score > bestScore) {
        best = option;
        bestScore = score;
      }
    }
  }
  return best;
}
