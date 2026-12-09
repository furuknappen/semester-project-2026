export function cleanUpTags(tags: string[]): string[] {
  return tags
    .flatMap((tag) => tag.split(/\s+/))
    .filter((t) => t.length > 0)
    .map((t) => `#${t.replace(/^#+/, "")}`);
}
