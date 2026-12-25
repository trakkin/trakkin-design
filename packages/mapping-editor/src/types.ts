export type Operator = "<=>" | "=>" | "!<=>" | "!=>";

export type Composition = "single" | "ordered" | "collective";

export type ValueForm =
  | { kind: "exact"; value: string }
  | { kind: "range"; lower: string; upper: string }
  | { kind: "set"; values: string[] };

export type PredicateForm = ValueForm & { name: string };

export type SelectionForm = {
  reference: string;
  target: string;
  predicates: PredicateForm[];
  start: string;
  end: string;
  weight: string;
};

export type ExpressionForm = { mode: Composition; selections: SelectionForm[] };

export type StatementForm = { operator: Operator; left: ExpressionForm; right: ExpressionForm };

export type Side = "left" | "right";

export type Location = { side: Side; index: number };

export type MappingDiagnostic = { severity: "error" | "warning"; message: string; location: Location | null };

export type MappingField = { name: string; role: "view" | "segment" | "ordinal" };

export type MappingPart = { target: string; fields: MappingField[] };

export type MappingIdentifier = { reference: string; parts: MappingPart[] };

export type MappingEntry = {
  reference: string;
  title: string;
  detail: string;
  source?: { name: string; icon: string | null };
  image: string | null;
  link: string | null;
  parts: MappingPart[];
  identifiers?: MappingIdentifier[];
};

export type MappingPosition = {
  coordinates: Record<string, string>;
  context: Record<string, string>;
  label: string;
  detail: string;
  /** What the source calls the part that this position is in. */
  within?: string;
  note?: string;
};

export type MappingPositionView = { context: Record<string, string>; cursor: string };

export type MappingPositions = {
  views?: MappingPositionView[];
  rows: MappingPosition[];
  next: string | null;
  complete: boolean;
};

export type MappingCheck = {
  record: string | null;
  form: StatementForm | null;
  entries: Record<string, MappingEntry>;
  diagnostics: MappingDiagnostic[];
};

export type MappingEditorSource = {
  /** Where entries come from. Without `all`, a search stays within one of them. */
  sources?: { label: string; all?: string; items: { value: string; label: string }[] };
  /** What a search starts with. */
  query?: string;
  search: (query: string, signal: AbortSignal, source?: string) => Promise<MappingEntry[]>;
  positions: (
    reference: string,
    target: string,
    cursor: string | null,
    signal: AbortSignal,
  ) => Promise<MappingPositions>;
  check: (input: { text: string; form: StatementForm | null }, signal: AbortSignal) => Promise<MappingCheck>;
};

export type MappingDraft = { text: string; form: StatementForm | null; entries: Record<string, MappingEntry> };
