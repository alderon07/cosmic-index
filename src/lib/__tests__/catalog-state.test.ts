import { expect, it } from "bun:test";
import { catalogState } from "../catalog-state";

it("shows a server error until retry, then follows the live query", () => {
  const initial = { isPending: true, fetchStatus: "idle", error: null } as const;
  expect(catalogState(initial, "Unavailable")).toEqual({ isLoading: false, error: "Unavailable" });
  expect(catalogState({ ...initial, fetchStatus: "fetching" }, "Unavailable"))
    .toEqual({ isLoading: true, error: null });
  const success = { ...initial, isPending: false };
  expect(catalogState(success, "Unavailable")).toEqual({ isLoading: false, error: null });
  expect(catalogState({ ...success, error: new Error("Retry failed") }, "Unavailable"))
    .toEqual({ isLoading: false, error: "Retry failed" });
});

it.each(["exoplanets", "small-bodies", "stars", "space-weather/events"])(
  "keeps server exception details out of %s client props",
  async (route) => {
    const source = await Bun.file(new URL(`../../app/${route}/page.tsx`, import.meta.url)).text();
    expect(source).not.toMatch(/initialError\s*=.*error\.message/);
  },
);
