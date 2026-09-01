import { Dialog as Primitive } from "bits-ui";

export { default as Drawer } from "./DialogDrawer.svelte";
export { default as Content } from "./DialogContent.svelte";
export { default as Header } from "./DialogHeader.svelte";
export { default as Body } from "./DialogBody.svelte";
export { default as Footer } from "./DialogFooter.svelte";

export const Close = Primitive.Close;
export const Description = Primitive.Description;
export const Root = Primitive.Root;
export const Title = Primitive.Title;
export const Trigger = Primitive.Trigger;
