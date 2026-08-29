<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  label: string;
  children: Snippet;
};

let { label, children }: Props = $props();
</script>

<section
  aria-label={label}
  class="page-gutter shrink-0 border-b border-border-subtle bg-surface-raised/35 py-(--toolbar-padding)"
>
  {@render children()}
</section>
