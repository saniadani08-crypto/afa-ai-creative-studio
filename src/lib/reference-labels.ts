import type { MediaKind } from "./studio";

export function sortReferences<T extends { kind: MediaKind }>(refs: T[]): T[] {
  const order: Record<MediaKind, number> = { image: 0, video: 1, audio: 2 };
  return [...refs].sort((a, b) => order[a.kind] - order[b.kind]);
}

// Each media kind has its own sequence, independent of mixed attachment order.
export function referenceNumbers(refs: { kind: MediaKind }[]): number[] {
  const counts: Record<MediaKind, number> = { image: 0, video: 0, audio: 0 };
  return refs.map((ref) => ++counts[ref.kind]);
}