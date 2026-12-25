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

export function formatTimestamp(value: string | number | null | undefined, fallback = "Not recorded"): string {
  const timestamp = typeof value === "number" ? value : value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? timestampFormatter.format(timestamp) : fallback;
}
