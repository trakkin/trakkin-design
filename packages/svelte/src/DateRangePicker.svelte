<script
  module
  lang="ts"
>
import type { CalendarDate } from "@internationalized/date";

export type DateRange = { start: CalendarDate; end: CalendarDate };
</script>

<script lang="ts">
import { getLocalTimeZone, today, toCalendarDate, type DateValue } from "@internationalized/date";
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import CalendarDays from "@lucide/svelte/icons/calendar-days";
import ChevronLeft from "@lucide/svelte/icons/chevron-left";
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
import { Popover, RangeCalendar } from "bits-ui";
import Button from "./button/Button.svelte";
import { buttonClasses } from "./button/styles";
import { controlSizes, menuTrigger } from "./input/styles";

type Props = { value?: DateRange; label?: string };

let { value = $bindable(), label = "Date range" }: Props = $props();
const zone = getLocalTimeZone();
const dates = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
const presets = [
  { label: "Today", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
];
let open = $state(false);
let panel = $state<HTMLDivElement | null>(null);
let draft = $state<NonNullable<RangeCalendar.RootProps["value"]>>({ start: undefined, end: undefined });
let month = $state.raw<DateValue>(today(zone));
const summary = $derived(value ? dates.formatRange(value.start.toDate(zone), value.end.toDate(zone)) : "All dates");
const compactSummary = $derived.by(() => {
  if (!value) return summary;
  const { start, end } = value;
  const current = start.year === today(zone).year && start.year === end.year;
  const format = new Intl.DateTimeFormat(
    undefined,
    current ? { month: "short", day: "numeric" } : { dateStyle: "short" },
  );
  return format.formatRange(start.toDate(zone), end.toDate(zone));
});
const navigation = buttonClasses("ghost", "icon");

function startEditing(visible: boolean) {
  if (!visible) return;
  draft = { start: value?.start, end: value?.end };
  month = value?.start ?? today(zone);
}

function preset(days: number) {
  const end = today(zone);
  draft = { start: end.subtract({ days: days - 1 }), end };
  month = end;
}

function apply() {
  if (!draft.start || !draft.end) return;
  value = { start: toCalendarDate(draft.start), end: toCalendarDate(draft.end) };
  open = false;
}
</script>

<Popover.Root
  bind:open
  onOpenChange={startEditing}
>
  <Popover.Trigger
    aria-label={`${label}: ${summary}`}
    title={`${label}: ${summary}`}
    class={[menuTrigger, controlSizes.md, "cursor-pointer", value && "border-accent/35 text-accent"]}
  >
    <CalendarDays
      size={15}
      class="shrink-0"
      aria-hidden="true"
    />
    <span class="min-w-0 flex-1 truncate text-left">
      <span class="sm:hidden">{compactSummary}</span><span class="hidden sm:inline">{summary}</span>
    </span>
    <ChevronsUpDown
      size={14}
      class="shrink-0 text-text-muted max-sm:hidden"
      aria-hidden="true"
    />
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Content
      bind:ref={panel}
      role="dialog"
      aria-label={label}
      align="end"
      sideOffset={6}
      collisionPadding={8}
      onOpenAutoFocus={(event) => {
        const day = panel?.querySelector<HTMLElement>('[data-range-calendar-day][tabindex="0"]');
        if (day) {
          event.preventDefault();
          day.focus();
        }
      }}
      class="z-50 max-h-(--bits-popover-content-available-height) w-80 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-panel border border-border-strong bg-surface-overlay text-label shadow-xl outline-none"
    >
      <div class="space-y-3 p-3">
        <div class="control-group justify-between">
          {#each presets as option (option.days)}
            <Button
              size="xs"
              class="flex-1"
              onclick={() => preset(option.days)}
            >
              {option.label}
            </Button>
          {/each}
        </div>
        <div
          class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-control border border-border-subtle bg-surface-panel px-2.5 py-2 text-center text-meta"
          aria-live="polite"
        >
          <span class={draft.start ? "text-text-primary" : "text-text-muted"}>
            {draft.start ? dates.format(draft.start.toDate(zone)) : "Start date"}
          </span>
          <ArrowRight
            size={13}
            class="text-text-muted"
            aria-hidden="true"
          />
          <span class={draft.end ? "text-text-primary" : "text-text-muted"}>
            {draft.end ? dates.format(draft.end.toDate(zone)) : "End date"}
          </span>
        </div>
        <RangeCalendar.Root
          bind:value={draft}
          bind:placeholder={month}
          calendarLabel={label}
          locale={dates.resolvedOptions().locale}
          weekdayFormat="short"
          fixedWeeks
          preventDeselect
        >
          {#snippet children({ months, weekdays })}
            <RangeCalendar.Header class="mb-2 flex items-center justify-between">
              <RangeCalendar.PrevButton>
                {#snippet child({ props })}<button
                    {...props}
                    aria-label="Previous month"
                    title="Previous month"
                    data-size="sm"
                    class={navigation}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </button>{/snippet}
              </RangeCalendar.PrevButton>
              <RangeCalendar.Heading class="font-semibold text-text-primary" />
              <RangeCalendar.NextButton>
                {#snippet child({ props })}<button
                    {...props}
                    aria-label="Next month"
                    title="Next month"
                    data-size="sm"
                    class={navigation}
                  >
                    <ChevronRight aria-hidden="true" />
                  </button>{/snippet}
              </RangeCalendar.NextButton>
            </RangeCalendar.Header>
            {#each months as displayed (displayed.value.toString())}
              <RangeCalendar.Grid class="w-full table-fixed text-center tabular-nums">
                <RangeCalendar.GridHead>
                  <RangeCalendar.GridRow>
                    {#each weekdays as day}<RangeCalendar.HeadCell class="h-6 text-meta font-medium text-text-muted">
                        {day}
                      </RangeCalendar.HeadCell>{/each}
                  </RangeCalendar.GridRow>
                </RangeCalendar.GridHead>
                <RangeCalendar.GridBody>
                  {#each displayed.weeks as week}
                    <RangeCalendar.GridRow>
                      {#each week as date (date.toString())}
                        <RangeCalendar.Cell
                          {date}
                          month={displayed.value}
                          class="py-0.5"
                        >
                          <RangeCalendar.Day class="date-range-day" />
                        </RangeCalendar.Cell>
                      {/each}
                    </RangeCalendar.GridRow>
                  {/each}
                </RangeCalendar.GridBody>
              </RangeCalendar.Grid>
            {/each}
          {/snippet}
        </RangeCalendar.Root>
      </div>
      <div class="control-group justify-between border-t border-border-subtle bg-white/2 px-3 py-2.5">
        <Button
          size="sm"
          variant="ghost"
          disabled={!value && !draft.start}
          onclick={() => {
            value = undefined;
            open = false;
          }}
        >
          Clear dates
        </Button>
        <Button
          size="sm"
          variant="primary"
          disabled={!draft.start || !draft.end}
          onclick={apply}
        >
          Apply
        </Button>
      </div>
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>

<style>
:global {
  .date-range-day {
    display: grid;
    place-items: center;
    height: var(--control-height-md);
    cursor: pointer;
    color: var(--text-secondary);
    border-radius: var(--radius-control);
    &[data-outside-month] {
      color: var(--text-disabled);
      cursor: default;
    }
    &[data-today] {
      box-shadow: inset 0 0 0 1px var(--accent);
    }
    &:not([data-disabled]):hover {
      background: var(--surface-selected);
    }
    &:is([data-selected], [data-highlighted]):not([data-disabled]) {
      color: var(--accent);
      background: color-mix(in oklab, var(--accent) 13%, transparent);
      border-radius: 0;
    }
    &:is([data-selection-start], [data-selection-end], [data-range-start], [data-range-end]):not([data-disabled]) {
      color: var(--accent-contrast);
      background: var(--accent);
      border-radius: var(--radius-control);
      font-weight: 600;
    }
    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }
  }
}
</style>
