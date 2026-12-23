import type { ThreadLabel, ThreadLabelColor } from "@t3tools/contracts/threadLabels";

import { cn } from "~/lib/utils";
import { textDirection } from "~/textDirection";

const THREAD_LABEL_CLASS_NAMES: Record<ThreadLabelColor, string> = {
  red: "bg-red-500/15 text-red-700 dark:text-red-300",
  orange: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  green: "bg-green-500/15 text-green-700 dark:text-green-300",
  teal: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  blue: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  purple: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
  pink: "bg-pink-500/15 text-pink-700 dark:text-pink-300",
  gray: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
};

export const THREAD_LABEL_SWATCH_CLASS_NAMES: Record<ThreadLabelColor, string> = {
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  teal: "bg-teal-500",
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
  gray: "bg-zinc-500",
};

export function ThreadLabelChip({ label }: { label: ThreadLabel }) {
  return (
    <span
      className={cn(
        "max-w-28 shrink-0 truncate rounded-sm px-1.5 text-2xs leading-4 font-medium",
        THREAD_LABEL_CLASS_NAMES[label.color],
      )}
      dir={textDirection(label.name)}
    >
      {label.name}
    </span>
  );
}

/** One clipped line, so a row's height does not depend on how many labels it has. */
export function ThreadLabelLine({
  labels,
  className,
}: {
  labels: ReadonlyArray<ThreadLabel>;
  className?: string;
}) {
  return (
    <span className={cn("box-content flex h-4 min-w-0 gap-1.5 overflow-hidden", className)}>
      {labels.map((label) => (
        <ThreadLabelChip key={label.name} label={label} />
      ))}
    </span>
  );
}
