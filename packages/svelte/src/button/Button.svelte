<script lang="ts">
import type { LucideIcon } from "@lucide/svelte";
import { Button as Primitive, type ButtonRootProps } from "bits-ui";
import Spinner from "../Spinner.svelte";
import { type ButtonSize, type ButtonVariant, buttonClasses } from "./styles";

type Props = ButtonRootProps & {
  size?: ButtonSize;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  loading?: boolean;
  square?: boolean;
};

let {
  children,
  class: className,
  size = "md",
  variant = "secondary",
  icon: Icon,
  loading = false,
  square = false,
  ...restProps
}: Props = $props();
const elementProps: ButtonRootProps = $derived(
  "href" in restProps ? restProps : { ...restProps, type: restProps.type ?? "button" },
);
const iconSize = $derived(size === "lg" ? 16 : size === "xs" ? 12 : 14);
</script>

<Primitive.Root
  {...elementProps}
  title={restProps.title ?? restProps["aria-label"]}
  disabled={loading || restProps.disabled}
  aria-busy={loading || restProps["aria-busy"]}
  data-size={size}
  class={[buttonClasses(variant, square ? "icon" : size), className]}
>
  {#if loading}
    <Spinner size={iconSize} />
  {:else if Icon}
    <Icon
      size={iconSize}
      aria-hidden="true"
    />
  {/if}
  {#if !loading || !square}{@render children?.()}{/if}
</Primitive.Root>
