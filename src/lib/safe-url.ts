const SOURCE_HOSTS = new Set([
  "api.nasa.gov",
  "ccmc.gsfc.nasa.gov",
  "kauai.ccmc.gsfc.nasa.gov",
  "services.swpc.noaa.gov",
  "www.swpc.noaa.gov",
]);

const ATTRIBUTION_HOSTS = new Set([
  ...SOURCE_HOSTS,
  "kp.gfz.de",
  "www-app3.gfz.de",
  "wdc.kugi.kyoto-u.ac.jp",
]);

function approvedUrl(value: string | null | undefined, hosts: ReadonlySet<string>) {
  if (!value || value.length > 2_000) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        !hosts.has(url.hostname)) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

export function sanitizeExternalHttpUrl(value: string | null | undefined) {
  return approvedUrl(value, SOURCE_HOSTS);
}

export function sanitizeAttributionUrl(value: string) {
  return approvedUrl(value, ATTRIBUTION_HOSTS);
}
