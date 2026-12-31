import { useAtomValue } from "@effect/atom-react";
import {
  isAtomCommandInterrupted,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import {
  mergeThreadLabels,
  visibleThreadLabels,
  withoutThreadLabel,
  withThreadLabel,
} from "@t3tools/client-runtime/threadLabels";
import type { EnvironmentId, ThreadId } from "@t3tools/contracts/baseSchemas";
import type { ThreadLabel, ThreadLabelColor } from "@t3tools/contracts/threadLabels";
import { useGT } from "gt-react";
import * as Atom from "effect/reactivity/Atom";

import { toastManager } from "../components/ui/toast";
import { useAtomCommand } from "./use-atom-command";
import { appAtomRegistry } from "../rpc/atomRegistry";
import { environmentServerConfigsAtom, serverEnvironment } from "./server";
import { threadEnvironment } from "./threads";

const sameLabels = (a: ReadonlyArray<ThreadLabel>, b: ReadonlyArray<ThreadLabel>) =>
  a.length === b.length &&
  a.every((label, index) => label.name === b[index]?.name && label.color === b[index]?.color);

/** Every connected machine's labels, merged by name. */
const allThreadLabelsAtom = Atom.make((get) =>
  mergeThreadLabels(
    [...get(environmentServerConfigsAtom).values()].map((config) => config.settings.threadLabels),
  ),
).pipe(Atom.withEquality(sameLabels), Atom.withLabel("web-thread-labels"));

export function useThreadLabels() {
  return useAtomValue(allThreadLabelsAtom);
}

export function useVisibleThreadLabels(
  environmentId: EnvironmentId,
  tags: ReadonlyArray<string> | undefined,
) {
  const all = useThreadLabels();
  const own = useAtomValue(serverEnvironment.threadLabelsAtom(environmentId));
  return visibleThreadLabels(tags, own, all);
}

interface LabelledThread {
  readonly id: ThreadId;
  readonly environmentId: EnvironmentId;
  readonly source: { readonly tags?: ReadonlyArray<string> | undefined };
}

// Native menus take only PNGs, so the dots cannot use the Tailwind classes. These are their 500s.
const SWATCH_HEX: Record<ThreadLabelColor, string> = {
  red: "#fb2c36",
  orange: "#ff6900",
  amber: "#fe9a00",
  green: "#00c950",
  teal: "#00bba7",
  blue: "#2b7fff",
  purple: "#ad46ff",
  pink: "#f6339a",
  gray: "#71717b",
};
const swatchImages = new Map<ThreadLabelColor, string>();

/** A 32px dot, which menus show at 16px. */
function swatchImage(color: ThreadLabelColor) {
  const cached = swatchImages.get(color);
  if (cached !== undefined) return cached;
  if (typeof document === "undefined") return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.fillStyle = SWATCH_HEX[color];
  context.arc(16, 16, 10, 0, Math.PI * 2);
  context.fill();
  const image = canvas.toDataURL("image/png");
  swatchImages.set(color, image);
  return image;
}

/** The entries of a thread's Labels menu. */
export function readThreadLabelMenu(thread: LabelledThread) {
  return appAtomRegistry.get(allThreadLabelsAtom).map(({ name, color }) => {
    const iconImage = swatchImage(color);
    return {
      name,
      checked: thread.source.tags?.includes(name) === true,
      ...(iconImage === undefined ? {} : { iconImage }),
    };
  });
}

export function useThreadLabelActions() {
  const gt = useGT();
  const updateSettings = useAtomCommand(serverEnvironment.updateSettings, { reportFailure: false });
  const setTag = useAtomCommand(threadEnvironment.setTag, { reportFailure: false });

  const report = (result: Awaited<ReturnType<typeof updateSettings | typeof setTag>>) => {
    if (result._tag !== "Failure" || isAtomCommandInterrupted(result)) return true;
    const error = squashAtomCommandFailure(result);
    toastManager.add({
      type: "error",
      title: gt`Could not update labels`,
      description: error instanceof Error ? error.message : gt`Check the connection and try again.`,
    });
    return false;
  };

  /** Applies `change` to each machine's list; a null or unchanged result leaves it alone. */
  const editLists = async (
    environmentIds: Iterable<EnvironmentId>,
    change: (list: ReadonlyArray<ThreadLabel>) => ReadonlyArray<ThreadLabel> | null,
  ) => {
    const configs = appAtomRegistry.get(environmentServerConfigsAtom);
    const results = await Promise.all(
      [...environmentIds].map(async (environmentId) => {
        const list = configs.get(environmentId)?.settings.threadLabels;
        const next = list === undefined ? null : change(list);
        if (next === null || next.length === list?.length) return true;
        return report(
          await updateSettings({ environmentId, input: { patch: { threadLabels: next } } }),
        );
      }),
    );
    return results.every(Boolean);
  };
  const connected = () => appAtomRegistry.get(environmentServerConfigsAtom).keys();

  return {
    createLabel: (label: ThreadLabel) =>
      editLists(connected(), (list) => withThreadLabel(list, label)),
    deleteLabel: (name: string) => editLists(connected(), (list) => withoutThreadLabel(list, name)),
    toggleThreadLabel: async (thread: LabelledThread, name: string) => {
      const tagged = thread.source.tags?.includes(name) !== true;
      const label = appAtomRegistry
        .get(allThreadLabelsAtom)
        .find((candidate) => candidate.name === name);
      // The thread's own machine needs the definition, or it shows nothing when used alone.
      if (tagged && label) {
        await editLists([thread.environmentId], (list) => withThreadLabel(list, label));
      }
      report(
        await setTag({
          environmentId: thread.environmentId,
          input: { threadId: thread.id, tag: name, tagged },
        }),
      );
    },
  };
}
