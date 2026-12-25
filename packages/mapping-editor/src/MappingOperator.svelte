<script lang="ts">
import { relationLabel } from "./form";

type Props = { value: string; inline?: boolean; decorative?: boolean };

let { value, inline = false, decorative = false }: Props = $props();
</script>

<code
  aria-hidden={decorative || undefined}
  title={relationLabel(value)}
  class={[
    "shrink-0 rounded-xs bg-accent/12 font-mono text-accent",
    inline ? "px-1 text-meta" : "px-1.5 py-0.5 text-label font-semibold",
  ]}
>
  {value}
</code>
