import { expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { NotificationMarkdown } from "./space-weather-page-client";

it("keeps notification text without loading external images or unapproved links", () => {
  const content = "![Chart](https://example.org/image) [Report](https://example.org/) [NOAA](https://www.swpc.noaa.gov/)";
  const html = renderToStaticMarkup(<NotificationMarkdown content={content} />);
  expect(html).not.toContain("<img");
  expect(html).not.toContain("example.org");
  expect(html).toContain("Chart");
  expect(html).toContain("Report");
  expect(html).toContain('href="https://www.swpc.noaa.gov/"');
});
