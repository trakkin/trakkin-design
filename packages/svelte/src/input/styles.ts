const control =
  "w-full min-w-0 text-label font-[450] text-text-secondary outline-none transition-[background-color,border-color,box-shadow] duration-(--motion-standard) ease-standard hover:border-border-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:bg-white/2 disabled:text-text-muted disabled:opacity-60 aria-invalid:border-danger/60 aria-invalid:focus-visible:border-danger/70 aria-invalid:focus-visible:ring-danger/20";

export const controlBase = `${control} rounded-control border border-border-subtle bg-white/3 caret-accent placeholder:text-text-muted hover:bg-white/4 focus-visible:bg-white/4`;
export const menuTrigger = `${control} menu-surface flex items-center justify-between gap-2 data-[state=open]:border-border-strong`;

export const controlSizes = {
  xs: "control-size px-1.5 text-meta",
  sm: "control-size px-2",
  md: "control-size px-2.5",
  lg: "control-size px-3",
};

export type ControlSize = keyof typeof controlSizes;

export const textareaSizes: Record<ControlSize, string> = {
  xs: "min-h-16 px-1.5 py-1 text-meta",
  sm: "min-h-20 px-2 py-1.5",
  md: "min-h-24 px-2.5 py-2",
  lg: "min-h-28 px-3 py-2.5",
};
