export function isSectionVisible(layout, key) {
  if (!layout?.sections) return true;
  return layout.sections.some((section) => section.key === key);
}

export function getSection(layout, key) {
  return layout?.sections?.find((section) => section.key === key);
}

/** CSS order for a homepage section, falling back to the given default. */
export const sectionOrder = (layout, key, fallback) => getSection(layout, key)?.order ?? fallback;
