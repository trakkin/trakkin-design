<script
  module
  lang="ts"
>
export type ArtworkImage = { src: string; fit: "cover" | "contain" };
</script>

<script lang="ts">
import ImageOff from "@lucide/svelte/icons/image-off";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "placeholder"> & {
  alt?: string;
  children?: Snippet;
  placeholder?: Snippet;
  shape?: "landscape" | "poster" | "square";
  images?: readonly ArtworkImage[];
  frame?: "card" | "thumbnail" | "bleed";
};

let {
  alt = "",
  children,
  placeholder,
  class: className,
  shape = "poster",
  frame = "card",
  images = [],
  ...restProps
}: Props = $props();
let failed = $state<string[]>([]);
const image = $derived(images.find((candidate) => candidate.src && !failed.includes(candidate.src)));

$effect(() => {
  const sources = new Set(images.map(({ src }) => src));
  if (failed.some((src) => !sources.has(src))) failed = failed.filter((src) => sources.has(src));
});

const shapeClasses = {
  landscape: "aspect-video",
  poster: "aspect-2/3",
  square: "aspect-square",
};
</script>

<div
  {...restProps}
  class={[
    "relative isolate overflow-hidden bg-surface-raised",
    frame !== "bleed" && "border border-border-subtle",
    frame === "card" && "rounded-panel",
    frame === "thumbnail" && "rounded-control",
    shapeClasses[shape],
    className,
  ]}
>
  {#if image}
    {#key image.src}
      {const src = $derived(image.src)}
      <img
        {alt}
        class={[
          "absolute inset-0 size-full",
          image.fit === "cover" ? "object-cover" : "object-contain",
          image.fit === "contain" && (shape === "square" ? "p-[10%]" : "p-[18%]"),
        ]}
        decoding="async"
        loading="lazy"
        onerror={() => failed.push(src)}
        {src}
      />
    {/key}
  {:else}
    <div
      class="absolute inset-0 grid place-items-center bg-[linear-gradient(145deg,var(--surface-raised),var(--surface-panel))] text-text-disabled"
    >
      {#if placeholder}
        {@render placeholder()}
      {:else}
        <ImageOff
          aria-hidden="true"
          size={20}
        />
      {/if}
    </div>
  {/if}
  {#if children}
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/74%)_0%,transparent_46%)]"
    ></div>
    {@render children()}
  {/if}
</div>
