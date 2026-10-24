import { createContext } from "svelte";
import type { MappingEditorSource } from "./types";

export const [useEditorSource, provideEditorSource] = createContext<() => MappingEditorSource>();
