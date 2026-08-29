<script
  module
  lang="ts"
>
export type Brand = {
  icon: string;
  name: string;
};
</script>

<script lang="ts">
type Props = { brand: Brand; compact?: boolean };

let { brand, compact = false }: Props = $props();
</script>

<div
  class={[
    "flex min-w-0 flex-1 items-center gap-2 font-semibold text-text-primary",
    compact ? "text-label" : "text-heading",
  ]}
>
  <img
    alt=""
    class={["shrink-0", compact ? "size-6" : "size-8"]}
    src={brand.icon}
  />
  <span class="block min-w-0 truncate tracking-tight">{brand.name}</span>
</div>
