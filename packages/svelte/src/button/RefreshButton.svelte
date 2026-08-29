<script lang="ts">
import RefreshCw from "@lucide/svelte/icons/refresh-cw";
import IconButton from "./IconButton.svelte";
import type { ButtonSize } from "./styles";

type Props = {
  label: string;
  onclick: () => void;
  busy: boolean;
  disabled?: boolean;
  size?: ButtonSize;
};

let { label, onclick, busy, disabled, size = "md" }: Props = $props();
</script>

<IconButton
  {label}
  {onclick}
  {disabled}
  {size}
  loading={busy}
  icon={RefreshCw}
/>
