<script lang="ts">
import type { ComponentProps } from "svelte";
import Button from "./Button.svelte";

type Props = ComponentProps<typeof Button> & { label: string };

let { label, ...restProps }: Props = $props();
</script>

<Button
  {...restProps}
  square
  aria-label={label}
/>
