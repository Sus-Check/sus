const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!siteUrl) {
  throw new Error('NEXT_PUBLIC_SITE_URL is missing from the environment file.');
}

export function getSiteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
