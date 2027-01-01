<script lang="ts">
import RefreshCw from "@lucide/svelte/icons/refresh-cw";
import IconButton from "./IconButton.svelte";
import type { ButtonSize } from "./styles";

type Props = {
  label: string;
  size?: ButtonSize;
  loading: boolean;
  disabled?: boolean;
  onclick: () => void;
};

let { label, size = "md", loading, disabled, onclick }: Props = $props();
</script>

<IconButton
  {label}
  {size}
  {loading}
  {disabled}
  {onclick}
  icon={RefreshCw}
/>
