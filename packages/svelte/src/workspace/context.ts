import { createContext } from "svelte";

type Workspace = {
  readonly scrollable: boolean;
  formatTitle: (title: string) => string;
};

export const [useWorkspace, provideWorkspace] = createContext<Workspace>();
