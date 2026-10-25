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

export type MappingField = { name: string };

export type MappingPart = { target: string; fields: MappingField[] };

export type MappingIdentifier = { reference: string; parts: MappingPart[] };

export type MappingEntry = {
  reference: string;
  title: string;
  detail: string;
  link: string | null;
  parts: MappingPart[];
  identifiers?: MappingIdentifier[];
};

export type MappingCheck = {
  record: string | null;
  form: StatementForm | null;
  entries: Record<string, MappingEntry>;
  diagnostics: MappingDiagnostic[];
};

export type MappingEditorSource = {
  search: (query: string, signal: AbortSignal) => Promise<MappingEntry[]>;
  check: (input: { text: string; form: StatementForm | null }, signal: AbortSignal) => Promise<MappingCheck>;
};

export type MappingDraft = { text: string; form: StatementForm | null; entries: Record<string, MappingEntry> };
