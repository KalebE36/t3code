import type { ThreadLabel } from "@t3tools/contracts/threadLabels";
import { ThreadTag } from "@t3tools/contracts/threadTags";
import * as Schema from "effect/Schema";

const isThreadTag = Schema.is(ThreadTag);

/** Every machine's labels as one list. The first definition of a name wins. */
export function mergeThreadLabels(
  lists: Iterable<ReadonlyArray<ThreadLabel>>,
): ReadonlyArray<ThreadLabel> {
  const byName = new Map<string, ThreadLabel>();
  for (const list of lists) {
    for (const label of list) if (!byName.has(label.name)) byName.set(label.name, label);
  }
  return [...byName.values()];
}

/** The boxes a thread shows. Tags nobody defined as a label stay hidden. */
export function visibleThreadLabels(
  tags: ReadonlyArray<string> | undefined,
  own: ReadonlyArray<ThreadLabel>,
  all: ReadonlyArray<ThreadLabel>,
): ReadonlyArray<ThreadLabel> {
  if (!tags?.length) return [];
  return all
    .filter((label) => tags.includes(label.name))
    .map((label) => own.find((candidate) => candidate.name === label.name) ?? label);
}

/** Null when the name is blank, invalid or already taken. */
export function withThreadLabel(
  list: ReadonlyArray<ThreadLabel>,
  label: ThreadLabel,
): ReadonlyArray<ThreadLabel> | null {
  const name = label.name.trim();
  if (!isThreadTag(name) || list.some((existing) => existing.name === name)) return null;
  return [...list, { name, color: label.color }];
}

export function withoutThreadLabel(
  list: ReadonlyArray<ThreadLabel>,
  name: string,
): ReadonlyArray<ThreadLabel> {
  return list.filter((label) => label.name !== name);
}
