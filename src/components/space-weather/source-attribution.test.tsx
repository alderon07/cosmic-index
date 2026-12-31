import { expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SourceAttribution } from "./source-attribution";

it("preserves geomagnetic links and renders untrusted sources as text only", () => {
  const render = (sourceUrl: string) => renderToStaticMarkup(
    <SourceAttribution source={{ sourceUrl, label: "Provider", observedAt: null,
      fetchedAt: "2026-01-01T00:00:00Z", quality: "realtime" }} />
  );
  expect(render("https://kp.gfz.de/")).toContain('href="https://kp.gfz.de/"');
  expect(render("https://example.org/")).not.toContain("href=");
  expect(render("https://example.org/")).toContain("Provider");
});
