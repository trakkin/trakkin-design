import { fromStore, writable } from "svelte/store";
import { positionGroups, type Group } from "./positions";
import type { MappingEditorSource, MappingPart, MappingPositions, MappingPositionView } from "./types";

type Fetch = (cursor: string | null) => Promise<MappingPositions>;

type Page = {
  groups: Group[];
  views: MappingPositionView[];
  view: string;
  next: string | null;
  complete: boolean;
  loading: boolean;
  failure: string;
};

export class Listing {
  readonly #part: MappingPart;
  readonly #fetch: Fetch;
  readonly #groups = new Map<string, Group>();
  readonly #page = fromStore(
    writable<Page>({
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

  get pending() {
    const { loading, next, failure } = this.page;
    return loading || next !== null || !!failure;
  }

  show(view: string) {
    this.#change({ view });
  }

  more() {
    const { loading, next, failure } = this.page;
    if (!loading && !failure && next !== null) {
      this.#change({ loading: true });
      this.#reading = this.#read(next);
    }
    return this.#reading;
  }

  // A page can end in the middle of a group. Load its remaining positions before editing it.
  async whole(key: string) {
    while (this.pending && !this.page.failure && this.page.groups.at(-1)?.key === key) await this.more();
    return this.page.failure ? undefined : this.#groups.get(key);
  }

  async #read(cursor: string | null) {
    try {
      const { views = this.page.views, next, complete, rows } = await this.#fetch(cursor);
      const groups = positionGroups(rows, this.#part.fields, views.length > 0, this.#groups);
      this.#change({ groups, views, next, complete, loading: false });
    } catch (cause) {
      const failure = cause instanceof Error ? cause.message : "Positions are unavailable.";
      this.#change({ failure, loading: false });
    }
  }

  #change(change: Partial<Page>) {
    this.#page.current = { ...this.#page.current, ...change };
  }
}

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
