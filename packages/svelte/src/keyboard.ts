const typing = "input, textarea, select, [contenteditable], [role=combobox], [role=textbox], [role=menu]";

/** Whether a page may use a key press as a shortcut, because no control needs it. */
export function isShortcut({ target, defaultPrevented, isComposing, ctrlKey, metaKey, altKey }: KeyboardEvent) {
  if (defaultPrevented || isComposing || ctrlKey || metaKey || altKey) return false;
  return !(target instanceof Element && target.closest(typing));
}
