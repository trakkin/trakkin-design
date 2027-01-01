<script lang="ts">
import Image from "@lucide/svelte/icons/image";
import { MediaArtwork } from "@trakkin/svelte";
import { joined } from "@trakkin/svelte/format";
import { splitReference } from "./reference";
import type { MappingEntry } from "./types";

type Props = { entry: MappingEntry; linked?: boolean };

let { entry, linked = false }: Props = $props();

const heading = $derived(entry.title || entry.reference);
const about = $derived(joined(entry.source?.name, entry.detail));
let icon = $derived(entry.source?.icon);
const id = $derived(entry.source ? splitReference(entry.reference).id : entry.reference);
</script>

<span class="flex min-w-0 grow items-center gap-3">
  <MediaArtwork
    frame="thumbnail"
    class="w-10 shrink-0"
    images={entry.image ? [{ src: entry.image, fit: "cover" }] : []}
  >
    {#snippet placeholder()}
      <Image
        aria-hidden="true"
        size={14}
      />
    {/snippet}
  </MediaArtwork>
  <span class="min-w-0 grow">
    {#if linked && entry.link}
      <a
        class="block truncate font-medium hover:text-accent"
        href={entry.link}
        title={heading}
        target="_blank"
        rel="noopener noreferrer"
      >
        {heading}
      </a>
    {:else}
      <strong
        class="block truncate font-medium"
        title={heading}
      >
        {heading}
      </strong>
    {/if}
    {#if about}
      <span
        class="flex items-center gap-1.5 text-label text-text-secondary"
        title={about}
      >
        {#if icon}
          <img
            src={icon}
            alt=""
            class="size-4 shrink-0 object-contain"
            onerror={() => (icon = undefined)}
          />
        {/if}
        <span class="truncate">{about}</span>
      </span>
    {/if}
    {#if entry.title}
      <code
        class="block truncate text-meta text-text-muted"
        title={entry.reference}
      >
        {id}
      </code>
    {/if}
  </span>
</span>
