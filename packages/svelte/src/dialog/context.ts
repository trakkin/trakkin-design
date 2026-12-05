import { createContext } from "svelte";

export type DialogExpansion = { readonly available: boolean; readonly expanded: boolean; toggle: () => void };

export const [useDialogExpansion, provideDialogExpansion, hasDialogExpansion] = createContext<DialogExpansion>();

export const fixedSize: DialogExpansion = { available: false, expanded: false, toggle: () => {} };
