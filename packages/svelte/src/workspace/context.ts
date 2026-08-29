import { createContext } from "svelte";

type Workspace = {
  formatTitle: (title: string) => string;
};

export const [useWorkspace, provideWorkspace] = createContext<Workspace>();
