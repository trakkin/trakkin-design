<script lang="ts">
import favicon from "@trakkin/brand/main/icon.svg";
import { IconButton, PageFrame, WorkspaceShell } from "@trakkin/svelte";
import "./consumer.css";
</script>

<svelte:head>
  <link
    rel="icon"
    href={favicon}
  />
</svelte:head>

<WorkspaceShell
  brand={{ name: "Trakkin", icon: favicon }}
  formatTitle={(title) => `Trakkin · ${title}`}
  navigation={[]}
  onnavigate={() => {}}
>
  {#snippet sidebarFooter()}{/snippet}
  <PageFrame title="Library">
    <IconButton
      label="Refresh"
      loading
    />
  </PageFrame>
</WorkspaceShell>
