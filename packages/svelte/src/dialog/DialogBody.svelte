<script lang="ts">
import type { Snippet } from "svelte";

type Props = { children: Snippet; flush?: boolean; class?: string };

let { children, flush = false, class: className }: Props = $props();
</script>

<div class={["min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain", !flush && "p-(--dialog-padding)", className]}>
  {@render children()}
</div>
