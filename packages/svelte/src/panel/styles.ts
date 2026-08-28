export const panelTones = {
  accent: "border-accent/20 bg-accent/4",
  danger: "border-danger/20 bg-danger/5",
  default: "border-border-subtle bg-white/2",
  dashed: "border-dashed border-border-strong bg-white/2",
  warning: "border-warning/20 bg-warning/5",
};

export type PanelTone = keyof typeof panelTones;
