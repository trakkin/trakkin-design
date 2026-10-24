import { createContext } from "svelte";
import type { TabsVariant } from "./styles";

export const [useTabsVariant, provideTabsVariant] = createContext<() => TabsVariant>();
