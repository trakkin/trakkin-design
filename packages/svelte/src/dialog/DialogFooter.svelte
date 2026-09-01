<script lang="ts">
import type { Snippet } from "svelte";

type Props = { children: Snippet; feedback?: Snippet };

let { children, feedback }: Props = $props();
</script>

<footer class="shrink-0 border-t border-border-subtle bg-white/2 px-(--dialog-padding) py-(--toolbar-padding)">
  {@render feedback?.()}
  <div class="control-group flex-wrap justify-end">{@render children()}</div>
</footer>
