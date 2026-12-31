import { expect, it } from "bun:test";

it("includes a mobile navigation menu with the same catalog destinations", async () => {
  const source = await Bun.file(new URL("./layout.tsx", import.meta.url)).text();
  expect(source).toContain("<MobileNavigation");
  expect(source).not.toContain("Small-Bodies");
});

it("offers an inline sign-in action in the signed-out billing state", async () => {
  const source = await Bun.file(new URL("./settings/billing/page.tsx", import.meta.url)).text();
  expect(source.split("const db =")[0]).toContain("<UserAuthButton inline");
});
