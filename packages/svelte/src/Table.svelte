<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLTableAttributes } from "svelte/elements";

type Props = Omit<HTMLTableAttributes, "children"> & {
  label: string;
  headings: Snippet;
  children: Snippet;
  viewportClass?: string;
};

let { label, headings, children, viewportClass, class: className, ...attributes }: Props = $props();
</script>

<div class={["min-w-0 overflow-auto rounded-panel border border-border-subtle bg-surface-panel", viewportClass]}>
  <table
    {...attributes}
    aria-label={label}
    class={["w-full border-separate border-spacing-0 text-left text-label whitespace-nowrap", className]}
  >
    <thead class="sticky top-0 z-10 bg-surface-raised text-meta text-text-muted">
      <tr class="[&>th]:border-b [&>th]:border-border-subtle [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
        {@render headings()}
      </tr>
    </thead>
    <tbody
      class="[&>tr]:transition-colors [&>tr]:duration-(--motion-standard) [&>tr]:ease-standard [&>tr:hover]:bg-white/3 [&>tr:focus-within]:bg-accent/5 [&>tr:not(:last-child)>*]:border-b [&>tr>*]:border-border-subtle [&>tr>*]:h-9 [&>tr>*]:px-3 [&>tr>*]:py-1.5 [&>tr>*]:align-middle"
    >
      {@render children()}
    </tbody>
  </table>
</div>
