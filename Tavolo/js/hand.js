// The player's hand, shared by every table: cards are split into even rows and CSS fits them to the
// width that is really available (overlapping them a little when there are many), so a hand never
// spills off the screen. It also remembers which cards have just been drawn, so they can be highlighted.

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

/**
 * items: the HTML of each card, in order. width: the width of the table area (px), if known.
 * Returns the hand element: `<div class="hand"><div class="hrow">…</div>…</div>`.
 */
export function handHTML(items, width, extra = '') {
  const n = items.length, r = rem();
  const avail = Math.min(width || innerWidth, 64 * r) - 2.6 * r;
  // as many cards per row as fit with at least 1.6rem of each one showing (the index stays readable)
  const perMax = Math.max(4, Math.floor((avail - 3 * r) / (1.6 * r)) + 1);
  const rows = Math.max(1, Math.ceil(n / perMax)), per = Math.max(1, Math.ceil(n / rows));
  let out = '';
  for (let k = 0; k < rows; k++) out += `<div class="hrow">${items.slice(k * per, (k + 1) * per).join('')}</div>`;
  const size = n <= 3 ? ' n3' : n <= 5 ? ' n5' : ' nx';
  return `<div class="hand${size}${extra}" style="--per:${per}">${out}</div>`;
}

/**
 * Remembers each seat's hand between two renders and returns the ids of the cards that have just
 * arrived in it (the last card drawn). Cards received into an empty hand (a new deal) are not marked.
 */
export function freshTracker() {
  let known = {}, fresh = {};
  return {
    reset() { known = {}; fresh = {}; },
    mark(seat, hand) {
      const ids = hand.map(c => c.id), prev = known[seat];
      if (prev && prev.size) {
        const add = ids.filter(id => !prev.has(id));
        if (add.length) fresh[seat] = new Set(add);
      } else fresh[seat] = new Set();
      const now = new Set(ids);
      for (const id of fresh[seat] || []) if (!now.has(id)) fresh[seat].delete(id);
      known[seat] = now;
      return fresh[seat] || new Set();
    }
  };
}
