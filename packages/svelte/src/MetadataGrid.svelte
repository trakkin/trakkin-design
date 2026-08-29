<script lang="ts">
type Props = { items: readonly (readonly [label: string, value: string, mono?: boolean])[] };

let { items }: Props = $props();
</script>

<dl class="grid min-w-0 gap-x-4 gap-y-3 text-meta @sm:grid-cols-2 @2xl:grid-cols-3">
  {#each items as [label, value, mono]}
    <div class="min-w-0">
      <dt class="text-text-muted">{label}</dt>
      <dd class={["mt-0.5 wrap-anywhere text-text-secondary", mono && "font-mono"]}>
        {value}
      </dd>
    </div>
  {/each}
</dl>
