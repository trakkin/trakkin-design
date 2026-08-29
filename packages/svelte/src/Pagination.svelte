<script lang="ts">
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import IconButton from "./button/IconButton.svelte";
import Spinner from "./Spinner.svelte";

type Props = {
  label: string;
  pageIndex: number;
  hasNext: boolean;
  loading: boolean;
  onprevious: () => void;
  onnext: () => void;
  class?: string;
};

let { label, pageIndex, hasNext, loading, onprevious, onnext, class: className }: Props = $props();
</script>

<nav
  aria-label={label}
  class={["flex shrink-0 items-center justify-center gap-1", className]}
>
  <IconButton
    label="Previous page"
    size="sm"
    disabled={loading || pageIndex === 0}
    onclick={onprevious}
    icon={ArrowLeft}
  />
  <span
    class="flex min-w-16 items-center justify-center gap-1.5 text-meta tabular-nums text-text-muted"
    aria-live="polite"
    aria-busy={loading}
  >
    {#if loading}<Spinner size={12} />{/if}
    Page {pageIndex + 1}
  </span>
  <IconButton
    label="Next page"
    size="sm"
    disabled={loading || !hasNext}
    onclick={onnext}
    icon={ArrowRight}
  />
</nav>
