<script lang="ts">
import { Dialog as Primitive } from "bits-ui";
import { tick } from "svelte";
import { MediaQuery } from "svelte/reactivity";
import { provideDialogExpansion } from "./context";
import { backdrop, centered, sheet, sheetBackdrop, widths } from "./styles";

type Props = Primitive.ContentProps & { size?: keyof typeof widths; expandable?: boolean; expanded?: boolean };

let {
  children,
  class: className,
  ref = $bindable(null),
  size = "md",
  expandable = false,
  expanded = $bindable(false),
  ...restProps
}: Props = $props();

const narrow = new MediaQuery("width < 40rem");
const reduced = new MediaQuery("prefers-reduced-motion: reduce");
const stacked = $derived(expandable && (expanded || narrow.current));

provideDialogExpansion({
  get available() {
    return expandable && !narrow.current;
  },
  get expanded() {
    return expanded;
  },
  toggle() {
    const surface = ref;
    const change = async () => {
      expanded = !expanded;
      await tick();
    };
    if (!surface || reduced.current || !document.startViewTransition) return void change();
    surface.style.viewTransitionName = "dialog";
    void document.startViewTransition(change).finished.finally(() => (surface.style.viewTransitionName = ""));
  },
});
</script>

<Primitive.Portal>
  <Primitive.Overlay class={stacked ? sheetBackdrop : backdrop} />
  <Primitive.Content
    bind:ref
    {...restProps}
    data-dialog-sheet={stacked ? "" : undefined}
    class={stacked ? [sheet, className] : [centered, widths[size], className]}
  >
    {@render children?.()}
  </Primitive.Content>
</Primitive.Portal>
