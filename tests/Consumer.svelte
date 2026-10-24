<script lang="ts">
import favicon from "@trakkin/brand/main/icon.svg";
import { MappingOperator } from "@trakkin/mapping-editor";
import { IconButton, PageFrame, Tabs, WorkspaceShell } from "@trakkin/svelte";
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
    <Tabs.Navigation
      label="Views"
      items={[
        { label: "Overview", href: "/overview" },
        { label: "Details", href: "/details" },
      ]}
      current="/details"
    >
      <IconButton
        label="Refresh"
        loading
      />
    </Tabs.Navigation>
    <MappingOperator value="<=>" />
  </PageFrame>
</WorkspaceShell>
