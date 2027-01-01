<script lang="ts">
import { useWorkspace } from "./context";

type Props = { title: string };

let { title }: Props = $props();

const workspace = useWorkspace();
</script>

<svelte:head><title>{workspace.formatTitle(title)}</title></svelte:head>
