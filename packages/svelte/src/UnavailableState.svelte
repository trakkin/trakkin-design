<script lang="ts">
import CloudOff from "@lucide/svelte/icons/cloud-off";
import RefreshCw from "@lucide/svelte/icons/refresh-cw";
import Button from "./button/Button.svelte";
import EmptyState from "./EmptyState.svelte";

type Props = { title: string; message: string; retry: () => void; retryLabel?: string };

let { title, message, retry, retryLabel = "Retry" }: Props = $props();
</script>

<EmptyState
  fill
  role="alert"
  icon={CloudOff}
  {title}
  description={message}
>
  {#snippet actions()}<Button
      size="sm"
      icon={RefreshCw}
      onclick={retry}
    >
      {retryLabel}
    </Button>{/snippet}
</EmptyState>
