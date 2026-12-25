/** What a side covers, one after another. Without a limit, it goes on past the last unit. */
export type Sequence = { units: { id: string; weight: number }[]; open: boolean };

export type Pair = [left: string | undefined, right: string | undefined];

export type Alignment = { pairs: Pair[]; unmatched: Set<string> };

/** Pairs the units of both sides in order, where a heavier unit spans several lighter ones. */
export function align(left: Sequence, right: Sequence): Alignment {
  const pairs: Pair[] = [];
  const sides = [left, right].map(({ units }) => ({ units, at: 0, rest: units[0].weight }));
  const [a, b] = sides;
  while (a.at < a.units.length && b.at < b.units.length) {
    pairs.push([a.units[a.at].id, b.units[b.at].id]);
    const step = Math.min(a.rest, b.rest);
    for (const side of sides) {
      side.rest -= step;
      if (!side.rest) side.rest = side.units[++side.at]?.weight ?? 0;
    }
  }
  const [spareLeft, spareRight] = sides.map(({ units, at }) => units.slice(at).map(({ id }) => id));
  const paired = new Set(pairs.at(-1));
  pairs.push(...spareLeft.filter((id) => !paired.has(id)).map((id): Pair => [id, undefined]));
  pairs.push(...spareRight.filter((id) => !paired.has(id)).map((id): Pair => [undefined, id]));
  return { pairs, unmatched: new Set(left.open || right.open ? [] : [...spareLeft, ...spareRight]) };
}

/** Puts two lists beside each other so that paired items share a row and the rest keep their place around them. */
export function lineUp<Item extends { id: string }>(left: Item[], right: Item[], pairs: Pair[]) {
  const rows: [left: Item | undefined, right: Item | undefined][] = [];
  const next = [0, 0];

  function take(side: 0 | 1, id: string | undefined) {
    const items = side ? right : left;
    const at = id === undefined ? -1 : items.findIndex((item, index) => index >= next[side] && item.id === id);
    if (at === -1) return [];
    const taken = items.slice(next[side], at + 1);
    next[side] = at + 1;
    return taken;
  }

  for (const [a, b] of pairs) {
    const [x, y] = [take(0, a), take(1, b)];
    const size = Math.max(x.length, y.length);
    for (let index = size; index > 0; index--) rows.push([x.at(-index), y.at(-index)]);
  }
  const [x, y] = [left.slice(next[0]), right.slice(next[1])];
  for (let index = 0; index < Math.max(x.length, y.length); index++) rows.push([x[index], y[index]]);
  return rows;
}
