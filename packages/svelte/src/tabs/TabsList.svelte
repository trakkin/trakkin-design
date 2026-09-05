<script lang="ts">
import { Tabs as Primitive } from "bits-ui";
import { tabsListClasses } from "./styles";

type Props = Primitive.ListProps;

let { children, class: className, ...restProps }: Props = $props();
</script>

<Primitive.List
  {...restProps}
  class={[tabsListClasses, className]}
>
  {@render children?.()}
</Primitive.List>
