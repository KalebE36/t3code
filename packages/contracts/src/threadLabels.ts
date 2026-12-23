import * as Schema from "effect/Schema";

import { ThreadTag } from "./threadTags.ts";

export const THREAD_LABEL_COLORS = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
  "gray",
] as const;
export const ThreadLabelColor = Schema.Literals(THREAD_LABEL_COLORS);
export type ThreadLabelColor = typeof ThreadLabelColor.Type;

/** A thread carries a label when it has a tag spelled like the label's name. */
export const ThreadLabel = Schema.Struct({ name: ThreadTag, color: ThreadLabelColor });
export type ThreadLabel = typeof ThreadLabel.Type;
