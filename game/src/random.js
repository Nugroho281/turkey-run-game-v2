// A tiny deterministic random source for DINNER BELL DASH. The world is
// built from one seed, so the same seed always spawns the same farmyard
// and the same seed always replays to the same outcome. Nothing here reads
// the clock or Math.random; every draw comes from the seed.

// Mulberry32: a small seeded generator with a full 32-bit period feel.
export function makeRng(seed) {
  let a = (Number(seed) >>> 0) || 0x9e3779b9;
  const rng = {
    // Next draw in [0, 1).
    next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // A float in [min, max).
    range(min, max) {
      return min + rng.next() * (max - min);
    },
    // A whole number in [min, max].
    whole(min, max) {
      return Math.floor(rng.range(min, max + 1));
    },
    // One element of a list, picked uniformly.
    pick(list) {
      return list[Math.floor(rng.next() * list.length)];
    },
    // True with probability p.
    chance(p) {
      return rng.next() < p;
    },
  };
  return rng;
}
