<script
  module
  lang="ts"
>
export type Brand = {
  icon: string;
  name: string;
  section?: string;
  href?: string;
  detail?: string | null;
  loading?: boolean;
};
</script>

<script lang="ts">
import Spinner from "../Spinner.svelte";

type Props = { brand: Brand; compact?: boolean };

let { brand, compact = false }: Props = $props();
</script>

<div class="flex min-w-0 flex-1 items-center gap-2">
  <svelte:element
    this={brand.href ? "a" : "div"}
    href={brand.href}
    class={["flex min-w-0 items-center gap-2 font-semibold text-text-primary", compact ? "text-label" : "text-heading"]}
  >
    <img
      alt=""
      class={["shrink-0", compact ? "size-6" : "size-8"]}
      src={brand.icon}
    />
    <span class="min-w-0">
      <span class="block truncate tracking-tight">
        {brand.name}{#if brand.section}{" "}<span class="text-text-muted">{brand.section}</span>{/if}
      </span>
      {#if !compact && brand.detail}
        <span
          class="block truncate text-meta font-normal text-text-muted"
          title={brand.detail}
        >
          {brand.detail}
        </span>
      {/if}
    </span>
  </svelte:element>
  {#if brand.loading}
    <Spinner size={14} />
  {/if}
</div>
