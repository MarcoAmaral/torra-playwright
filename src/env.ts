export const BASE_URL = (process.env.BASE_URL ?? 'https://labs.marcoamaral.com').replace(
  /\/+$/,
  '',
);

export function requireCleanKey(): string {
  const key = process.env.TORRA_CLEAN_KEY;
  if (!key) throw new Error("Set TORRA_CLEAN_KEY to Torra's clean-mode key.");
  return key;
}

export function torraUrl(path: string, base: string = BASE_URL): string {
  return `${base.replace(/\/+$/, '')}${path}`;
}
