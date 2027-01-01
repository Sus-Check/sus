/** Returns the configured public API base URL, or null when running in standalone UI mode. */
export function getApiBaseUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) {
    return null;
  }
  return value.replace(/\/$/, '');
}
