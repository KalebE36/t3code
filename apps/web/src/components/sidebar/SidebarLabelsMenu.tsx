import { THREAD_LABEL_COLORS, type ThreadLabelColor } from "@t3tools/contracts/threadLabels";
import { T, useGT } from "gt-react";
import { CheckIcon, TagIcon, XIcon } from "lucide-react";
import { type FormEvent, useState } from "react";

import { cn } from "~/lib/utils";
import { useThreadLabelActions, useThreadLabels } from "~/state/threadLabels";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Popover, PopoverPopup, PopoverTrigger } from "../ui/popover";
import { SidebarHeaderIconButton } from "./SidebarThreadHeader";
import { THREAD_LABEL_SWATCH_CLASS_NAMES, ThreadLabelChip } from "./ThreadLabelChips";

export function SidebarLabelsMenu() {
  const gt = useGT();
  const labels = useThreadLabels();
  const { createLabel, deleteLabel } = useThreadLabelActions();
  const [name, setName] = useState("");
  const [color, setColor] = useState<ThreadLabelColor>("blue");
  const [saving, setSaving] = useState(false);
  const trimmed = name.trim();
  const taken = labels.some((label) => label.name === trimmed);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || trimmed === "" || taken) return;
    setSaving(true);
    if (await createLabel({ name: trimmed, color })) setName("");
    setSaving(false);
  };

  return (
    <Popover>
      <PopoverTrigger render={<SidebarHeaderIconButton label={gt`Labels`} />}>
        <TagIcon />
      </PopoverTrigger>
      <PopoverPopup align="start" width="sm" padding="compact">
        <div className="flex flex-col gap-2">
          <form className="flex flex-col gap-2" onSubmit={(event) => void submit(event)}>
            <Input
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
              placeholder={gt`Label name`}
              aria-label={gt`Label name`}
              maxLength={64}
            />
            <div className="flex flex-wrap gap-1" role="group" aria-label={gt`Label color`}>
              {THREAD_LABEL_COLORS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-label={option}
                  aria-pressed={option === color}
                  onClick={() => setColor(option)}
                  className={cn(
                    "grid size-5 cursor-pointer place-items-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-ring",
                    THREAD_LABEL_SWATCH_CLASS_NAMES[option],
                  )}
                >
                  {option === color ? <CheckIcon className="size-3" aria-hidden /> : null}
                </button>
              ))}
            </div>
            {taken ? (
              <p className="text-xs text-muted-foreground">
                <T>A label with this name already exists.</T>
              </p>
            ) : null}
            <Button type="submit" size="sm" disabled={saving || trimmed === "" || taken}>
              <T>Create label</T>
            </Button>
          </form>
          {labels.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              <T>No labels yet. Create one, then right-click a thread to apply it.</T>
            </p>
          ) : (
            <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto border-t pt-2">
              {labels.map((label) => (
                <li key={label.name} className="flex min-w-0 items-center justify-between gap-2">
                  <ThreadLabelChip label={label} />
                  <Button
                    type="button"
                    size="icon-micro"
                    variant="ghost-muted"
                    aria-label={gt`Delete label ${{ name: label.name }}`}
                    onClick={() => void deleteLabel(label.name)}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverPopup>
    </Popover>
  );
}
