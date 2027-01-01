<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import Copy from "@lucide/svelte/icons/copy";
import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
import Button from "./Button.svelte";

type Props = { value: string; label?: string; iconOnly?: boolean; class?: string };

let { value, label = "Copy", iconOnly = false, class: className }: Props = $props();

let feedback = $state<"Copied" | "Copy failed">();
let timer: ReturnType<typeof setTimeout>;
let attempt = 0;

$effect(() => {
  void value;
  feedback = undefined;
  return () => {
    attempt++;
    clearTimeout(timer);
  };
});

async function copy() {
  const current = ++attempt;
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(value);
    if (current !== attempt) return;
    feedback = "Copied";
  } catch {
    if (current !== attempt) return;
    feedback = "Copy failed";
  }
  timer = setTimeout(() => (feedback = undefined), 1800);
}
</script>

<Button
  aria-label={label}
  class={className}
  variant="ghost"
  square={iconOnly}
  size={iconOnly ? "xs" : "sm"}
  title={feedback ?? label}
  icon={feedback === "Copied" ? Check : feedback ? TriangleAlert : Copy}
  onclick={copy}
>
  <span
    class={{ "sr-only": iconOnly }}
    aria-live="polite"
  >
    {feedback ?? "Copy"}
  </span>
</Button>
