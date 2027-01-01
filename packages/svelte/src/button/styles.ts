import type { ControlSize } from "../input/styles";

const base =
  "control-size relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 border font-medium outline-none transition-[background-color,border-color,color,filter,box-shadow] duration-(--motion-standard) ease-standard focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-wait aria-busy:opacity-80";

const sizes: Record<ControlSize, string> = {
  xs: "rounded-control px-1.5 text-meta",
  sm: "rounded-control px-2 text-label max-[22.5rem]:px-1.5",
  md: "rounded-control px-2.5 text-label",
  lg: "rounded-control px-3 text-body",
};

const variants = {
  danger: "border-danger/25 bg-danger/6 text-danger hover:border-danger/40 hover:bg-danger/10",
  ghost:
    "border-transparent bg-transparent text-text-secondary hover:bg-white/7 hover:text-text-primary data-[state=open]:bg-white/7 data-[state=open]:text-text-primary",
  primary: "border-accent/25 bg-accent/10 text-accent hover:border-accent/40 hover:bg-accent/15",
  secondary: "border-border-subtle bg-white/3 text-text-secondary hover:border-border-strong hover:bg-white/5",
  warning: "border-warning/25 bg-warning/8 text-warning hover:border-warning/40 hover:bg-warning/12",
  success: "border-success/25 bg-success/8 text-success hover:border-success/40 hover:bg-success/12",
};

export type ButtonSize = ControlSize;
export type ButtonVariant = keyof typeof variants;

export function buttonClasses(variant: ButtonVariant, size: ButtonSize | "icon") {
  return [base, size === "icon" ? "icon-button" : sizes[size], variants[variant]];
}
