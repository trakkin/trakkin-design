import { fromStore, writable } from "svelte/store";
import { positionGroups, type Group } from "./positions";
import type { MappingEditorSource, MappingPart, MappingPosition, MappingPositions, MappingPositionView } from "./types";

type Fetch = (cursor: string | null) => Promise<MappingPositions>;

type Page = {
  rows: MappingPosition[];
  groups: Group[];
  views: MappingPositionView[];
  /** The view to show until a selection names one. */
  view: string;
  next: string | null;
  complete: boolean;
  loading: boolean;
  failure: string;
};

/** The positions of one part of an entry, loaded page by page. */
export class Listing {
  readonly #part: MappingPart;
  readonly #fetch: Fetch;
  readonly #page = fromStore(
    writable<Page>({
      rows: [],
      groups: [],
      views: [],
      view: "",
      next: null,
      complete: true,
      loading: true,
      failure: "",
    }),
  );
  #reading: Promise<void>;

  constructor(part: MappingPart, cursor: string | null, fetch: Fetch) {
    this.#part = part;
    this.#fetch = fetch;
    this.#reading = this.#read(cursor);
  }

  get page() {
    return this.#page.current;
  }

  /** Whether positions may still follow the ones listed so far. */
  get pending() {
    const { loading, next, failure } = this.page;
    return loading || next !== null || !!failure;
  }

  show(view: string) {
    this.#change({ view });
  }

  /** Loads the next page, or waits for the one that is loading. */
  more() {
    const { loading, next, failure } = this.page;
    if (!loading && !failure && next !== null) {
      this.#change({ loading: true });
      this.#reading = this.#read(next);
    }
    return this.#reading;
  }

  /** A group with all of its positions, since the last one may go on past the loaded rows. */
  async whole(key: string) {
    while (this.pending && !this.page.failure && this.page.groups.at(-1)?.key === key) await this.more();
    return this.page.failure ? undefined : this.page.groups.find((group) => group.key === key);
  }

  async #read(cursor: string | null) {
    try {
      const { views = [], next, complete, ...result } = await this.#fetch(cursor);
      const rows = [...this.page.rows, ...result.rows];
      const groups = positionGroups(rows, this.#part.fields, views.length > 0);
      this.#change({ rows, groups, views, next, complete, loading: false });
    } catch (cause) {
      const failure = cause instanceof Error ? cause.message : "Positions are unavailable.";
      this.#change({ failure, loading: false });
    }
  }

  #change(change: Partial<Page>) {
    this.#page.current = { ...this.#page.current, ...change };
  }
}

/** The listings that an editor has opened, so that both sides and both layouts share them. */
export class Listings {
  readonly #source: () => MappingEditorSource;
  readonly #revision = fromStore(writable(0));
  #open = new Map<string, Listing>();
  #controller = new AbortController();

  constructor(source: () => MappingEditorSource) {
    this.#source = source;
  }

  of(reference: string, part: MappingPart, view: string | null = null) {
    const key = JSON.stringify([this.#revision.current, reference, part.target, view]);
    let listing = this.#open.get(key);
    if (!listing) {
      const { signal } = this.#controller;
      listing = new Listing(part, view, (cursor) => this.#source().positions(reference, part.target, cursor, signal));
      this.#open.set(key, listing);
    }
    return listing;
  }

  clear() {
    this.#controller.abort();
    this.#controller = new AbortController();
    this.#open = new Map();
    this.#revision.current++;
  }
}
