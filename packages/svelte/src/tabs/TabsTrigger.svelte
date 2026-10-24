<script lang="ts">
import { Tabs as Primitive } from "bits-ui";
import { useTabsVariant } from "./context";
import { tabsTriggerClasses } from "./styles";

type Props = Primitive.TriggerProps;

let { children, class: className, ...restProps }: Props = $props();

const variant = useTabsVariant();
</script>

<Primitive.Trigger
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  class={[tabsTriggerClasses(variant()), className]}
>
  {@render children?.()}
</Primitive.Trigger>
