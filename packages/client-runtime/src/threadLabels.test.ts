import { describe, expect, it } from "vite-plus/test";

import {
  mergeThreadLabels,
  visibleThreadLabels,
  withoutThreadLabel,
  withThreadLabel,
} from "./threadLabels.ts";

const bug = { name: "bug", color: "red" } as const;
const auth = { name: "auth", color: "blue" } as const;

describe("thread labels", () => {
  it("merges machines by name, keeping the first spelling of a color", () => {
    expect(mergeThreadLabels([[bug], [{ name: "bug", color: "green" }, auth]])).toEqual([
      bug,
      auth,
    ]);
  });

  it("shows only defined tags, in label order, with the thread's own machine color first", () => {
    const all = [bug, auth];
    expect(
      visibleThreadLabels(["auth", "private", "bug"], [{ name: "bug", color: "green" }], all),
    ).toEqual([{ name: "bug", color: "green" }, auth]);
    expect(visibleThreadLabels(undefined, [], all)).toEqual([]);
  });

  it("rejects a duplicate or blank name and trims a new one", () => {
    expect(withThreadLabel([bug], { name: "bug", color: "blue" })).toBeNull();
    expect(withThreadLabel([], { name: "  ", color: "blue" })).toBeNull();
    expect(withThreadLabel([], { name: " ui ", color: "blue" })).toEqual([
      { name: "ui", color: "blue" },
    ]);
  });

  it("removes by name", () => {
    expect(withoutThreadLabel([bug, auth], "bug")).toEqual([auth]);
  });
});
