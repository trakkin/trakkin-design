<script lang="ts">
import type { Snippet } from "svelte";
import type { IconComponent } from "./icon";
import SectionHeading from "./SectionHeading.svelte";

type Props = {
  title: string;
  icon?: IconComponent;
  id?: string;
  actions?: Snippet;
  children: Snippet;
};

let { title, icon, id, actions, children }: Props = $props();
</script>

<section
  {id}
  aria-label={title}
  class="min-w-0 scroll-mt-5 space-y-3"
>
  <SectionHeading
    {icon}
    {actions}
  >
    {title}
  </SectionHeading>
  {@render children()}
</section>
