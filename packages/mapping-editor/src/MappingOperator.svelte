<script lang="ts">
import { relations } from "./form";

type Props = { value: string; inline?: boolean; decorative?: boolean };

let { value, inline = false, decorative = false }: Props = $props();
</script>

<code
  aria-hidden={decorative || undefined}
  title={relations.find((relation) => relation.value === value)?.label}
  class={[
    "shrink-0 rounded-xs bg-accent/12 font-mono text-accent",
    inline ? "px-1 text-meta" : "px-1.5 py-0.5 text-label font-semibold",
  ]}
>
  {value}
</code>
