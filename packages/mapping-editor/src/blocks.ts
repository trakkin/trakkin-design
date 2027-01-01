import type { Sequence } from "./alignment";
import { matches, type EntryForm, type SideForm } from "./form";
import type { Listing, Listings } from "./listing";
import { chosenView, extent, type Group, type Position } from "./positions";
import { unlisted } from "./reference";
import type { MappingEntry, MappingPart, MappingPositionView, PredicateForm } from "./types";

export type Block = {
  id: string;
  name: string;
  form: EntryForm;
  entry: MappingEntry;
  part?: MappingPart;
  base?: Listing;
  view?: MappingPositionView;
  listing?: Listing;
  sections: Section[];
  beyond: PredicateForm[][];
};

export type Section = { id: string; group: Group; cells: Cell[]; chosen: number };

export type Cell = { id: string; position: Position; chosen: boolean };

export function sideBlocks(
  side: string,
  { entries: forms }: SideForm,
  entries: Record<string, MappingEntry>,
  listings: Listings,
) {
  return forms.map((form, index): Block => {
    const entry = entries[form.reference] ?? unlisted(form.reference);
    const id = `${side}-${index}`;
    const name = forms.length > 1 ? entry.title || entry.reference : "";
    return { id, name, form, entry, sections: [], beyond: [], ...listed(id, form, entry, listings) };
  });
}

function listed(id: string, form: EntryForm, entry: MappingEntry, listings: Listings) {
  const { reference, target, pieces } = form;
  const part = entry.parts.find((item) => item.target === target);
  if (!part) return;
  const base = listings.of(reference, part);
  const { views, view: shown } = base.page;
  const [first] = views;
  const view = chosenView(views, pieces) ?? views.find(({ cursor }) => cursor === shown) ?? first;
  const listing = view === first ? base : listings.of(reference, part, view.cursor);
  const { groups, nextCursor } = listing.page;
  const counts = pieces.map(() => 0);
  const sections = groups.map((group, at) => {
    let chosen = 0;
    const cells = group.positions.map((position, index) => {
      let selected = false;
      for (const [i, piece] of pieces.entries()) {
        if (piece.length && matches(piece, position.values)) {
          counts[i]++;
          selected = true;
        }
      }
      if (selected) chosen++;
      return { id: `${id}-${at}-${index}`, position, chosen: selected };
    });
    return { id: `${id}-${at}`, group, cells, chosen };
  });
  const beyond = pieces.filter((piece, index) => {
    const size = extent(piece);
    return piece.length && (size === Infinity ? !counts[index] || nextCursor !== null : counts[index] !== size);
  });
  return { part, base, view, listing, sections, beyond };
}

export function sequence({ mode, entries }: SideForm, blocks: Block[]): Sequence | undefined {
  const pieces = entries.flatMap((entry) => entry.pieces);
  if (mode === "collective" && pieces.length > 1) return undefined;
  if (blocks.some(({ form, part, beyond }) => !form.reference || (form.target && !part) || beyond.length)) {
    return undefined;
  }
  const units = blocks.flatMap(({ id, form, sections }) => {
    const cells = sections.flatMap((section) => section.cells.filter(({ chosen }) => chosen));
    return (form.target ? cells : [{ id }]).map((unit) => ({ id: unit.id, weight: Number(form.weight || 1) }));
  });
  if (!units.length || !units.every(({ weight }) => weight > 0)) return undefined;
  return { units, open: pieces.some((piece) => extent(piece) === Infinity) };
}
