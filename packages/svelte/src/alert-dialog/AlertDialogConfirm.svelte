<script lang="ts">
import { AlertDialog } from "bits-ui";
import type { Snippet } from "svelte";
import Notice from "../Notice.svelte";
import Spinner from "../Spinner.svelte";
import AlertDialogAction from "./AlertDialogAction.svelte";
import AlertDialogCancel from "./AlertDialogCancel.svelte";
import AlertDialogContent from "./AlertDialogContent.svelte";

type Props = {
  title: string;
  confirmLabel: string;
  variant?: "primary" | "danger";
  busy: boolean;
  allowCloseWhileBusy?: boolean;
  disabled?: boolean;
  error?: string;
  onconfirm: () => void;
  onCloseAutoFocus?: AlertDialog.ContentProps["onCloseAutoFocus"];
  children: Snippet;
  details?: Snippet;
};

let {
  title,
  confirmLabel,
  variant = "danger",
  busy,
  allowCloseWhileBusy = false,
  disabled,
  error,
  onconfirm,
  onCloseAutoFocus,
  children,
  details,
}: Props = $props();

const locked = $derived(busy && !allowCloseWhileBusy);
</script>

<AlertDialogContent
  {onCloseAutoFocus}
  escapeKeydownBehavior={locked ? "ignore" : "close"}
  interactOutsideBehavior={locked ? "ignore" : "close"}
>
  {#snippet header()}
    <AlertDialog.Title class="text-heading font-semibold wrap-anywhere">{title}</AlertDialog.Title>
  {/snippet}
  <AlertDialog.Description class="space-y-3 text-label leading-5 wrap-anywhere text-text-secondary">
    {@render children()}
  </AlertDialog.Description>
  {@render details?.()}
  {#if error}<Notice>{error}</Notice>{/if}
  {#snippet footer()}
    <AlertDialogCancel disabled={locked}>Cancel</AlertDialogCancel>
    <AlertDialogAction
      {variant}
      disabled={busy || disabled}
      aria-busy={busy}
      onclick={(event) => {
        event.preventDefault();
        onconfirm();
      }}
    >
      {#if busy}<Spinner size={14} />{/if}{confirmLabel}
    </AlertDialogAction>
  {/snippet}
</AlertDialogContent>
