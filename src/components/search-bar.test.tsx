import { expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SearchBar } from "./search-bar";

it("keeps an accessible catalog name when a query replaces the placeholder", () => {
  const html = renderToStaticMarkup(
    <SearchBar value="Ceres" onChange={() => {}} placeholder="Search small bodies" />
  );
  expect(html).toContain('aria-label="Search small bodies"');
});
