import { expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Pagination } from "./pagination";
import { ObservatoryShell } from "./observatory/observatory-shell";

it("provides compact pagination with position, endpoints and adjacent pages", () => {
  const html = renderToStaticMarkup(<Pagination currentPage={4} totalPages={266} onPageChange={() => {}} />);
  expect(html).toContain("4 / 266");
  for (const page of ["first", "previous", "next", "last"]) {
    expect(html).toContain(`aria-label="Go to ${page} page"`);
  }
  expect(html).toContain('aria-label="Go to page 5"');
});

it("leaves the main landmark to the site layout", () => {
  const html = renderToStaticMarkup(<ObservatoryShell active="signals">Test</ObservatoryShell>);
  expect(html).not.toContain("<main");
  expect(html).toContain('aria-current="page"');
});

it("stacks long page counts so five-digit catalogs leave room for navigation", () => {
  const html = renderToStaticMarkup(
    <Pagination currentPage={67013} totalPages={67014} onPageChange={() => {}} />
  );
  expect(html).toContain('aria-label="Page 67013 of 67014"');
  expect(html).toContain('of 67014');
  expect(html).not.toContain('67013 / 67014');
});
