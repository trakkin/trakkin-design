<script lang="ts">
import ArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
import {
  AlertDialog,
  Dialog,
  Field,
  IconButton,
  Notice,
  Select,
  Spinner,
  Tabs,
  Textarea,
  TextInput,
} from "@trakkin/svelte";
import { preference } from "@trakkin/svelte/preferences";
import { untrack, type Snippet } from "svelte";
import { align } from "./alignment";
import { sequence, sideBlocks, type Block } from "./blocks";
import { provideEditorSource } from "./context";
import { complete, emptyForm, relations, type EditorForm } from "./form";
import { Listings } from "./listing";
import MappingOperator from "./MappingOperator.svelte";
import Positions, { type Layout } from "./Positions.svelte";
import Side from "./Side.svelte";
import { editorForm, owner, statementForm } from "./statement";
import type { MappingCheck, MappingDraft, MappingEditorSource, Operator, PredicateForm } from "./types";

type Props = {
  open: boolean;
  title: string;
  base: string;
  source: MappingEditorSource;
  draft: MappingDraft;
  multiple?: boolean;
  busy?: boolean;
  failure?: string;
  actions?: Snippet;
  footer: Snippet<[{ record: string | null; checking: boolean }]>;
};

let {
  open = $bindable(),
  title,
  base,
  source,
  draft,
  multiple = false,
  busy = false,
  failure = "",
  actions: extra,
  footer,
}: Props = $props();

const expansion = $derived(
  preference({
    storage: "localStorage",
    base,
    name: "mapping-editor-expanded",
    valid: (value) => typeof value === "boolean",
  }),
);
const arrangement = $derived(
  preference({
    storage: "localStorage",
    base,
    name: "mapping-editor-layout",
    valid: (value): value is Layout => value === "grid" || value === "list",
  }),
);
const listings = new Listings(() => source);

let mode = $state<"guided" | "dsl">("guided");
let text = $state("");
let form = $state<EditorForm>(emptyForm());
let entries = $state<MappingDraft["entries"]>({});
let rationale = $state("");
let checked = $state.raw<MappingCheck>();
let checking = $state(false);
let problem = $state("");
let switching = $state("");
let conversion = $state<AbortController>();
let discarding = $state(false);
let expanded = $state(false);
let layout = $state<Layout>("grid");
let initial = $state("");
const guided = $derived(mode === "guided");
const pending = $derived(!!conversion);
const snapshot = $derived(JSON.stringify({ text, form: guided ? form : null, rationale }));
const dirty = $derived(snapshot !== initial);
const left = $derived(sideBlocks("left", form.left, entries, listings));
const right = $derived(sideBlocks("right", form.right, entries, listings));
const alignment = $derived.by(() => {
  const [a, b] = [sequence(form.left, left), sequence(form.right, right)];
  return a && b && align(a, b);
});
const uneven = $derived(guided && !!alignment?.unmatched.size);
const ready = $derived(guided ? complete(form) && !uneven : !!text.trim());
const comment = $derived(rationale.trim() ? `# ${rationale.trim()}\n` : "");
const notices = $derived(
  guided ? (checked?.diagnostics.filter(({ location }) => !location) ?? []) : (checked?.diagnostics ?? []),
);
const errors = $derived(uneven ? 1 : (checked?.diagnostics.filter(({ severity }) => severity === "error").length ?? 0));
const warnings = $derived(checked?.diagnostics.filter(({ severity }) => severity === "warning").length ?? 0);

provideEditorSource(() => source);

$effect(() => {
  if (!open) return;
  const next = draft;
  untrack(() => {
    listings.clear();
    text = next.text;
    form = next.form ? editorForm($state.snapshot(next.form), next.entries) : emptyForm();
    entries = { ...next.entries };
    mode = next.form || !next.text.trim() ? "guided" : "dsl";
    switching = "";
  });
  return () => {
    conversion?.abort();
    conversion = undefined;
  };
});

$effect(() => {
  if (!open) return;
  untrack(() => {
    rationale = "";
    expanded = expansion.read() ?? false;
    layout = arrangement.read() ?? "grid";
    initial = snapshot;
  });
});

$effect(() => {
  const input = { text: comment + text, form: guided ? statementForm($state.snapshot(form)) : null };
  const active = open && ready;
  problem = "";
  checking = active;
  if (!active) {
    checked = undefined;
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    try {
      const result = await source.check(input, controller.signal);
      if (controller.signal.aborted) return;
      checked = result;
      entries = { ...entries, ...result.entries };
    } catch (cause) {
      if (controller.signal.aborted) return;
      checked = undefined;
      problem = message(cause);
    } finally {
      if (!controller.signal.aborted) checking = false;
    }
  }, 300);
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
});

function message(cause: unknown) {
  return cause instanceof Error ? cause.message : "The mapping could not be checked.";
}

async function changeMode(next: string) {
  if (next === mode || pending) return;
  switching = "";
  if (next === "dsl" && ![...form.left.entries, ...form.right.entries].some((entry) => entry.reference)) {
    mode = "dsl";
    return;
  }
  if (next === "guided" && !text.trim()) {
    form = emptyForm();
    mode = "guided";
    return;
  }
  const controller = new AbortController();
  conversion = controller;
  try {
    const result = await source.check(
      { text, form: next === "dsl" ? statementForm($state.snapshot(form)) : null },
      controller.signal,
    );
    if (controller.signal.aborted) return;
    entries = { ...entries, ...result.entries };
    if (next === "dsl" && result.record !== null) {
      text = result.record;
      mode = "dsl";
    } else if (next === "guided" && result.form) {
      form = editorForm(result.form, entries);
      mode = "guided";
    } else {
      switching =
        result.diagnostics
          .filter(({ severity }) => severity === "error")
          .map((diagnostic) => diagnostic.message)
          .join(" ") || "Guided mode edits one mapping at a time.";
    }
  } catch (cause) {
    if (!controller.signal.aborted) switching = message(cause);
  } finally {
    if (!controller.signal.aborted) conversion = undefined;
  }
}

function choosePositions({ form, base, view }: Block, pieces: PredicateForm[][]) {
  if (view) base?.show(view.cursor);
  form.pieces = pieces;
}

/** What the check says about a side's entries, one list for each. */
function diagnosticsOf(side: "left" | "right") {
  return form[side].entries.map((_, index) =>
    (checked?.diagnostics ?? []).filter(
      ({ location }) => location?.side === side && owner(form[side], location.index) === index,
    ),
  );
}

function close() {
  if (busy) return;
  if (dirty) discarding = true;
  else open = false;
}
</script>

<Dialog.Root bind:open={() => open, (next) => (next ? (open = true) : close())}>
  <Dialog.Content
    size="wide"
    expandable
    bind:expanded={() => expanded, (value) => expansion.write((expanded = value))}
    interactOutsideBehavior="ignore"
    escapeKeydownBehavior={busy ? "ignore" : "close"}
  >
    <Dialog.Header
      {title}
      closeLabel="Close mapping editor"
      disabled={busy}
      onclose={close}
    >
      {#snippet actions()}
        <Tabs.Root
          variant="segmented"
          value={mode}
          onValueChange={changeMode}
        >
          <Tabs.List aria-label="Editor mode">
            <Tabs.Trigger
              value="guided"
              disabled={pending || busy}
            >
              Guided
            </Tabs.Trigger>
            <Tabs.Trigger
              value="dsl"
              disabled={pending || busy}
            >
              DSL
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs.Root>
        {@render extra?.()}
      {/snippet}
    </Dialog.Header>
    <Dialog.Body class="@container">
      <div
        class="space-y-(--section-gap)"
        inert={busy || pending}
      >
        {#if switching}
          <Notice>{switching}</Notice>
        {/if}
        {#if guided}
          <Field label="Relationship">
            <Select
              ariaLabel="Relationship"
              value={form.operator}
              items={relations}
              onValueChange={(value) => (form.operator = value as Operator)}
            />
          </Field>
          <div class="grid items-start gap-3 @2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <Side
              title="Left side"
              bind:form={form.left}
              bind:entries
              blocks={left}
              diagnostics={diagnosticsOf("left")}
            />
            <div class="flex items-center justify-center gap-2 @2xl:flex-col @2xl:pt-16">
              <MappingOperator
                value={form.operator}
                decorative
              />
              <IconButton
                size="sm"
                icon={ArrowLeftRight}
                label="Swap sides"
                onclick={() => ([form.left, form.right] = [form.right, form.left])}
              />
            </div>
            <Side
              title="Right side"
              bind:form={form.right}
              bind:entries
              blocks={right}
              diagnostics={diagnosticsOf("right")}
            />
          </div>
          {#if [...left, ...right].some(({ part }) => part)}
            <Positions
              {left}
              {right}
              {alignment}
              bind:layout={() => layout, (value) => arrangement.write((layout = value))}
              onchoose={choosePositions}
              onretry={() => listings.clear()}
            />
          {/if}
        {:else}
          <Field label="Mapping DSL">
            <Textarea
              bind:value={text}
              maxlength={multiple ? 2097152 : 65536}
              spellcheck={false}
              rows={12}
              class="font-mono"
            />
          </Field>
          {#if multiple}
            <p class="text-meta text-text-muted">Leave a blank line between mappings.</p>
          {/if}
        {/if}
        {#if problem}
          <Notice>{problem}</Notice>
        {:else if notices.length}
          <section class="space-y-2">
            {#each notices as diagnostic, index (index)}
              <Notice tone={diagnostic.severity === "error" ? "danger" : "warning"}>{diagnostic.message}</Notice>
            {/each}
          </section>
        {/if}
        <Field label="Note">
          <TextInput
            maxlength={512}
            bind:value={rationale}
            placeholder={guided && form.operator.startsWith("!") ? "Explain why" : "Optional"}
          />
        </Field>
      </div>
    </Dialog.Body>
    <Dialog.Footer>
      {#snippet feedback()}
        {#if failure}<Notice class="mb-2 max-h-20 overflow-y-auto">{failure}</Notice>{/if}
      {/snippet}
      <p
        class="mr-auto flex min-w-0 items-center gap-2 text-label"
        aria-live="polite"
      >
        {#if checking || pending}
          <Spinner
            size={12}
            class="text-text-muted"
          /><span class="text-text-muted">Checking</span>
        {:else if problem || errors}
          <span class="size-1.5 shrink-0 rounded-full bg-danger"></span><span>
            {problem ? "Couldn't check this mapping" : errors === 1 ? "1 problem to fix" : `${errors} problems to fix`}
          </span>
        {:else if checked}
          <span class="size-1.5 shrink-0 rounded-full bg-success"></span><span>
            Ready{warnings ? ` \u00b7 ${warnings === 1 ? "1 warning" : `${warnings} warnings`}` : ""}
          </span>
        {/if}
      </p>
      {@render footer({
        record: checked && !checking && !errors ? checked.record : null,
        checking: checking || pending,
      })}
    </Dialog.Footer>
    <AlertDialog.Root bind:open={discarding}>
      <AlertDialog.Confirm
        title="Discard changes?"
        confirmLabel="Discard"
        variant="danger"
        busy={false}
        onconfirm={() => {
          discarding = false;
          open = false;
        }}
      >
        Your changes to this mapping will be lost.
      </AlertDialog.Confirm>
    </AlertDialog.Root>
  </Dialog.Content>
</Dialog.Root>
