const timestampFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function sentenceLabel(value: string): string {
  return value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
}

export function countLabel(count: number, noun: string, plural = `${noun}s`): string {
  return `${count.toLocaleString()} ${count === 1 ? noun : plural}`;
}

export function joined(...parts: unknown[]) {
  return parts.filter(Boolean).join(" \u00b7 ");
}

export function dayLabel(date: Date, { now = new Date(), timeZone }: { now?: Date; timeZone?: string } = {}): string {
  // Calendar days can be 23 or 25 hours apart when the clocks change.
  const day = (value: Date) => Date.parse(value.toLocaleDateString("en-CA", { timeZone })) / 86_400_000;
  const age = day(now) - day(date);
  if (age === 0) return "Today";
  if (age === 1) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "long", timeZone });
}

export function formatTimestamp(value: string | number | null | undefined, fallback = "Not recorded"): string {
  const timestamp = typeof value === "number" ? value : value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? timestampFormatter.format(timestamp) : fallback;
}
