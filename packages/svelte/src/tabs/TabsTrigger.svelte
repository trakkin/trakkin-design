<script lang="ts">
import { Tabs as Primitive } from "bits-ui";
import { tabsTriggerClasses } from "./styles";

type Props = Primitive.TriggerProps;

let { children, class: className, ...restProps }: Props = $props();
</script>

<Primitive.Trigger
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  class={[tabsTriggerClasses, className]}
>
  {@render children?.()}
</Primitive.Trigger>
