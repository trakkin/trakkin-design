<script
  module
  lang="ts"
>
import type { IconComponent } from "../icon";

export type NavigationItem = { href: string; label: string; icon: IconComponent; count?: number };
</script>

<script lang="ts">
import Menu from "@lucide/svelte/icons/menu";
import type { Snippet } from "svelte";
import IconButton from "../button/IconButton.svelte";
import * as DropdownMenu from "../dropdown-menu";
import { provideWorkspace } from "./context";
import WorkspaceBrand, { type Brand } from "./WorkspaceBrand.svelte";

type Props = {
  brand: Brand;
  formatTitle: (title: string) => string;
  navigation: readonly NavigationItem[];
  current?: string;
  onnavigate: (href: string) => void;
  sidebarActions?: Snippet;
  sidebarTools?: Snippet;
  sidebarFooter: Snippet;
  mobileActions?: Snippet;
  mobileFooter?: Snippet;
  scrollable?: boolean;
  workspace?: HTMLElement;
  children: Snippet;
};

let {
  brand,
  formatTitle,
  navigation,
  current,
  onnavigate,
  sidebarActions,
  sidebarTools,
  sidebarFooter,
  mobileActions,
  mobileFooter,
  scrollable = false,
  workspace = $bindable(),
  children,
}: Props = $props();

provideWorkspace({
  get scrollable() {
    return scrollable;
  },
  formatTitle: (title) => formatTitle(title),
});
</script>

{#snippet badge(count = 0)}
  {#if count}
    <span class="ml-auto rounded-full bg-white/8 px-1.5 text-meta text-text-secondary tabular-nums">{count}</span>
  {/if}
{/snippet}

<a
  href="#workspace"
  class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface-panel focus:p-2"
>
  Skip to workspace
</a>
<div class="app-canvas relative h-dvh overflow-hidden p-1.5 sm:p-3 lg:pl-0">
  <div class="flex h-full min-h-0">
    <aside
      aria-label="Sidebar"
      class="hidden w-(--sidebar-width) shrink-0 flex-col px-4 pt-2 lg:flex"
    >
      <div class="flex min-h-(--control-height-md) shrink-0 items-center gap-3 px-1">
        <WorkspaceBrand {brand} />
        {@render sidebarActions?.()}
      </div>
      {@render sidebarTools?.()}
      <nav
        aria-label="Primary navigation"
        class="mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto"
      >
        {#each navigation as item (item.href)}
          {const active = $derived(current === item.href)}
          <a
            href={item.href}
            aria-current={active ? "page" : undefined}
            class={[
              "relative flex h-(--control-height-md) items-center gap-2.5 rounded-md px-2 text-label font-[520] transition-[background-color,color] duration-(--motion-fast)",
              active
                ? "bg-white/6 text-text-primary shadow-[inset_0_0_0_1px_rgb(255_255_255/4%)]"
                : "text-text-muted hover:bg-white/4 hover:text-text-secondary",
            ]}
          >
            {#if active}
              <span
                aria-hidden="true"
                class="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-accent"
              ></span>
            {/if}
            <item.icon
              aria-hidden="true"
              class={active ? "text-accent" : "text-text-muted"}
              size={14}
            />
            <span>{item.label}</span>
            {@render badge(item.count)}
          </a>
        {/each}
      </nav>
      <footer class="mt-3 shrink-0">{@render sidebarFooter()}</footer>
    </aside>
    <section
      class="app-workspace flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-overlay border border-border-strong"
    >
      <header class="flex h-11 shrink-0 items-center gap-2.5 border-b border-border-subtle px-3 lg:hidden">
        <WorkspaceBrand
          {brand}
          compact
        />
        {@render mobileActions?.()}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <IconButton
                {...props}
                label="Open navigation"
                icon={Menu}
              />
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            align="end"
            class="min-w-48"
          >
            {#if brand.detail}
              <p
                class="px-2 py-1.5 text-meta text-text-muted"
                title={brand.detail}
              >
                {brand.detail}
              </p>
            {/if}
            {#each navigation as item (item.href)}
              {const active = $derived(current === item.href)}
              <DropdownMenu.Item
                aria-current={active ? "page" : undefined}
                class={["min-h-(--control-height-md)", active && "bg-white/6 text-text-primary"]}
                onSelect={() => onnavigate(item.href)}
              >
                <item.icon
                  size={14}
                  aria-hidden="true"
                  class={active ? "text-accent" : undefined}
                />
                <span>{item.label}</span>
                {@render badge(item.count)}
              </DropdownMenu.Item>
            {/each}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </header>
      <main
        id="workspace"
        bind:this={workspace}
        tabindex="-1"
        class={[
          "min-h-0 min-w-0 flex-1",
          scrollable ? "scroll-pt-8 overflow-auto overscroll-contain" : "overflow-hidden",
        ]}
      >
        {@render children()}
      </main>
      {#if mobileFooter}
        <div
          class="shrink-0 border-t border-border-subtle px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] empty:hidden lg:hidden"
        >
          {@render mobileFooter()}
        </div>
      {/if}
    </section>
  </div>
</div>
