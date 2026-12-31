import { expect, it } from "bun:test";
import { sanitizeExternalHttpUrl } from "../safe-url";
import { ObservatorySourceUrlSchema } from "../observatory-url";

it("keeps approved DONKI and NOAA links", () => {
  for (const url of ["https://ccmc.gsfc.nasa.gov/DONKI/view/Alert/1", "https://www.swpc.noaa.gov/"]) {
    expect(sanitizeExternalHttpUrl(url)).toBe(url);
  }
});

it.each([
  "http://api.nasa.gov/",
  "https://ccmc.gsfc.nasa.gov.example.org/",
  "https://example.org/",
  "https://user:pass@api.nasa.gov/",
  "https://api.nasa.gov:9000/",
  "https://kp.gfz.de/",
  "invalid",
])("rejects unapproved weather and observatory links %s", (url) => {
  expect(sanitizeExternalHttpUrl(url)).toBeUndefined();
  expect(ObservatorySourceUrlSchema.safeParse(url).success).toBeFalse();
});
