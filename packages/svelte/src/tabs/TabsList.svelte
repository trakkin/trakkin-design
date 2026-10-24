<script lang="ts">
import { Tabs as Primitive } from "bits-ui";
import { useTabsVariant } from "./context";
import { tabsListClasses } from "./styles";

type Props = Primitive.ListProps;

let { children, class: className, ...restProps }: Props = $props();

const variant = useTabsVariant();
</script>

<Primitive.List
  {...restProps}
  class={[tabsListClasses(variant()), className]}
>
  {@render children?.()}
</Primitive.List>
