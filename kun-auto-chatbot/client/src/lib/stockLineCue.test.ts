import { describe, expect, it } from "vitest";
import { closeStockLineCue, openStockLineCue, stockLineCueAllowed } from "./stockLineCue";

function view(matches: Record<string, boolean>) {
  return {
    matchMedia(query: string) {
      return { matches: Boolean(matches[query]) } as MediaQueryList;
    },
  };
}

describe("stockLineCueAllowed", () => {
  it("allows desktop hover when motion is allowed", () => {
    expect(
      stockLineCueAllowed(
        view({
          "(prefers-reduced-motion: reduce)": false,
          "(hover: hover) and (pointer: fine) and (min-width: 1024px)": true,
        }),
      ),
    ).toBe(true);
  });

  it("blocks touch, narrow screens, and reduced motion", () => {
    expect(
      stockLineCueAllowed(
        view({
          "(prefers-reduced-motion: reduce)": false,
          "(hover: hover) and (pointer: fine) and (min-width: 1024px)": false,
        }),
      ),
    ).toBe(false);
    expect(
      stockLineCueAllowed(
        view({
          "(prefers-reduced-motion: reduce)": true,
          "(hover: hover) and (pointer: fine) and (min-width: 1024px)": true,
        }),
      ),
    ).toBe(false);
  });
});

describe("openStockLineCue", () => {
  it("adds the open class on the same turn when the desktop gate matches", () => {
    const card = { classList: new Set<string>() } as unknown as HTMLElement;
    const classes = new Set<string>();
    card.classList = {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
    } as unknown as DOMTokenList;

    const scope = globalThis as typeof globalThis & { window?: { matchMedia: (query: string) => { matches: boolean } } };
    const original = scope.window;
    scope.window = {
      matchMedia: (query: string) => ({ matches: query.includes("min-width: 1024px") }),
    };
    openStockLineCue(card);
    expect(classes.has("is-line-cue")).toBe(true);
    closeStockLineCue(card);
    expect(classes.has("is-line-cue")).toBe(false);
    scope.window = original;
  });

  it("does not open the bubble when reduced motion or the desktop gate blocks it", () => {
    const classes = new Set<string>();
    const card = {
      classList: {
        add: (name: string) => classes.add(name),
        remove: (name: string) => classes.delete(name),
      },
    } as unknown as HTMLElement;
    const scope = globalThis as typeof globalThis & { window?: { matchMedia: (query: string) => { matches: boolean } } };
    const original = scope.window;

    scope.window = {
      matchMedia: (query: string) => ({ matches: query.includes("prefers-reduced-motion") || query.includes("min-width: 1024px") }),
    };
    openStockLineCue(card);
    expect(classes.has("is-line-cue")).toBe(false);

    scope.window = {
      matchMedia: () => ({ matches: false }),
    };
    openStockLineCue(card);
    expect(classes.has("is-line-cue")).toBe(false);
    scope.window = original;
  });
});
