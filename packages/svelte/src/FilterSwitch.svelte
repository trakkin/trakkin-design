<script lang="ts">
import Switch from "./Switch.svelte";

type Props = {
  label: string;
  ariaLabel?: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (value: boolean) => void;
};

let { label, ariaLabel = label, checked, disabled, onCheckedChange }: Props = $props();
</script>

<label
  title={ariaLabel}
  class="control-group control-size shrink-0 cursor-pointer rounded-control border border-border-subtle bg-surface-raised/40 px-2 text-label text-text-secondary transition-colors hover:border-border-strong has-disabled:cursor-not-allowed has-disabled:opacity-55"
>
  <Switch
    size="sm"
    aria-label={ariaLabel}
    {checked}
    {disabled}
    {onCheckedChange}
  />
  {label}
</label>
