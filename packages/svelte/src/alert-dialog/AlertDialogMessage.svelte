<script lang="ts">
import { AlertDialog } from "bits-ui";
import type { Snippet } from "svelte";
import AlertDialogCancel from "./AlertDialogCancel.svelte";
import AlertDialogContent from "./AlertDialogContent.svelte";

type Props = { title: string; children: Snippet };

let { title, children }: Props = $props();
</script>

<AlertDialogContent>
  {#snippet header()}
    <AlertDialog.Title class="text-heading font-semibold wrap-anywhere">{title}</AlertDialog.Title>
  {/snippet}
  <AlertDialog.Description class="text-label leading-5 wrap-anywhere text-text-secondary">
    {@render children()}
  </AlertDialog.Description>
  {#snippet footer()}
    <AlertDialogCancel variant="secondary">Close</AlertDialogCancel>
  {/snippet}
</AlertDialogContent>
