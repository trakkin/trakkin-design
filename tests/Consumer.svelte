<script lang="ts">
import favicon from "@trakkin/brand/main/icon.svg";
import { IconButton } from "@trakkin/svelte";
import "./consumer.css";
</script>

<svelte:head>
  <link
    rel="icon"
    href={favicon}
  />
</svelte:head>

<IconButton
  label="Refresh"
  loading
/>
