<script lang="ts">
import Spinner from "./Spinner.svelte";

type Props = {
  label?: string;
  inline?: boolean;
  class?: string;
};

let { label = "Loading\u2026", inline = false, class: className }: Props = $props();
</script>

<div
  class={[
    "flex min-w-0 items-center gap-2 text-label text-text-muted",
    inline ? "py-2" : "min-h-40 flex-1 justify-center px-4 py-8",
    className,
  ]}
  role="status"
>
  <Spinner size={inline ? 14 : 16} />{label}
</div>
