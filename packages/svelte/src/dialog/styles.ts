export const backdrop =
  "fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] transition-opacity duration-(--motion-emphasis) ease-kinetic data-starting-style:opacity-0 data-ending-style:opacity-0";

const surface =
  "fixed z-50 flex flex-col overflow-hidden rounded-overlay border border-border-strong text-text-primary outline-none duration-(--motion-emphasis) ease-kinetic data-nested-open:scale-[0.985] data-nested-open:brightness-75";

export const centered = `${surface} top-1/2 left-1/2 max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] -translate-x-1/2 -translate-y-1/2 bg-surface-panel shadow-[0_20px_60px_rgb(0_0_0/38%)] transition-[opacity,translate,scale,filter] data-starting-style:translate-y-[calc(-50%+0.25rem)] data-starting-style:opacity-0 data-ending-style:translate-y-[calc(-50%+0.25rem)] data-ending-style:opacity-0`;

export const drawer = `${surface} inset-y-1.5 right-1.5 w-[calc(100%-0.75rem)] bg-surface-overlay shadow-[-12px_12px_56px_rgb(0_0_0/44%)] transition-[translate,scale,filter] sm:inset-y-3 sm:right-3 sm:w-[calc(100%-1.5rem)] data-starting-style:translate-x-[calc(100%+1rem)] data-ending-style:translate-x-[calc(100%+1rem)]`;

export const widths = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-2xl",
  wide: "max-w-[52rem]",
};
