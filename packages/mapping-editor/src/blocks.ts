import type { Sequence } from "./alignment";
import type { EntryForm, SideForm } from "./form";
import type { Listing, Listings } from "./listing";
import { chosenView, extent, isChosen, type Group, type Position } from "./positions";
import { unlisted } from "./reference";
import type { MappingEntry, MappingPart, MappingPositionView, PredicateForm } from "./types";

/** An entry on one side, with the list that its positions are chosen from. */
export type Block = {
  id: string;
  /** Tells entries on the same side apart, and is empty when there is only one. */
  name: string;
  form: EntryForm;
  entry: MappingEntry;
  part?: MappingPart;
  /** The part in the first view, which knows about the others. */
  base?: Listing;
  view?: MappingPositionView;
  listing?: Listing;
  sections: Section[];
  /** Pieces that name more than the loaded positions. */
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
  const { groups, next } = listing.page;
  const sections = groups.map((group, at) => {
    const cells = group.positions.map((position, index) => ({
      id: `${id}-${at}-${index}`,
      position,
      chosen: isChosen(pieces, position),
    }));
    return { id: `${id}-${at}`, group, cells, chosen: cells.filter(({ chosen }) => chosen).length };
  });
  const positions = groups.flatMap((group) => group.positions);
  const beyond = pieces.filter((piece) => {
    const found = positions.filter((position) => isChosen([piece], position)).length;
    const size = extent(piece);
    return piece.length && (size === Infinity ? !found || next !== null : found !== size);
  });
  return { part, base, view, listing, sections, beyond };
}

/** What a side covers in order, unless it has none or the lists can't tell yet. */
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
