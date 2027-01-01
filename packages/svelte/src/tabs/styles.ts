export type TabsVariant = "segmented" | "underline";

export function tabsListClasses(variant: TabsVariant = "underline"): string[] {
  return [
    "inline-flex items-center data-[orientation=vertical]:min-w-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
    variant === "underline"
      ? "min-h-(--control-height-lg) gap-4 @max-md:data-[orientation=horizontal]:gap-1 data-[orientation=vertical]:gap-1"
      : "gap-0.5 rounded-control border border-border-subtle bg-surface-canvas/60 p-0.5",
  ];
}

export function tabsTriggerClasses(variant: TabsVariant = "underline"): string[] {
  return [
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap text-label text-text-muted outline-none transition-[background-color,color,box-shadow] duration-(--motion-standard) ease-standard hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 data-[state=active]:text-text-primary data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-disabled:pointer-events-none data-disabled:opacity-35",
    variant === "underline"
      ? "relative min-h-[max(2.25rem,var(--control-height-lg))] self-stretch px-0.5 font-medium @max-xs:data-[orientation=horizontal]:text-meta after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:rounded-t-full after:bg-accent after:opacity-0 after:content-[''] data-[state=active]:after:opacity-100 data-[orientation=vertical]:min-h-(--control-height-md) data-[orientation=vertical]:px-2 data-[orientation=vertical]:after:top-0 data-[orientation=vertical]:after:right-0 data-[orientation=vertical]:after:bottom-0 data-[orientation=vertical]:after:left-auto data-[orientation=vertical]:after:h-auto data-[orientation=vertical]:after:w-0.5 data-[orientation=vertical]:after:rounded-l-full"
      : "h-[calc(var(--control-height-md)-6px)] rounded-sm px-2.5 font-medium hover:bg-white/3 data-[state=active]:bg-surface-selected data-[state=active]:shadow-[inset_0_0_0_1px_var(--border-subtle)] has-[>svg:only-child]:w-7 has-[>svg:only-child]:px-0",
  ];
}
