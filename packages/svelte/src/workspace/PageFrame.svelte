<script lang="ts">
import type { ComponentProps, Snippet } from "svelte";
import RefreshButton from "../button/RefreshButton.svelte";
import PageHeader from "../PageHeader.svelte";
import { useWorkspace } from "./context";
import PageTitle from "./PageTitle.svelte";

type Props = {
  title: string;
  documentTitle?: string;
  refresh?: ComponentProps<typeof RefreshButton>;
  actions?: Snippet;
  children: Snippet;
};

let { title, documentTitle = title, refresh, actions: pageActions, children }: Props = $props();

const workspace = useWorkspace();
</script>

<PageTitle title={documentTitle} />

<div class={["flex min-w-0 flex-col", workspace.scrollable ? "min-h-full" : "h-full min-h-0"]}>
  <PageHeader {title}>
    {#snippet actions()}
      {#if refresh}<RefreshButton {...refresh} />{/if}
      {@render pageActions?.()}
    {/snippet}
  </PageHeader>
  {@render children()}
</div>
