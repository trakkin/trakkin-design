<script lang="ts">
import CloudOff from "@lucide/svelte/icons/cloud-off";
import RefreshCw from "@lucide/svelte/icons/refresh-cw";
import Button from "./button/Button.svelte";
import EmptyState from "./EmptyState.svelte";

type Props = {
  title: string;
  description: string;
  onretry: () => void;
};

let { title, description, onretry }: Props = $props();
</script>

<EmptyState
  fill
  role="alert"
  icon={CloudOff}
  {title}
  {description}
>
  {#snippet actions()}
    <Button
      size="sm"
      icon={RefreshCw}
      onclick={onretry}
    >
      Retry
    </Button>
  {/snippet}
</EmptyState>
