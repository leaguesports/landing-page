/**
 * IndexNow key (https://www.indexnow.org). Search engines fetch it from
 * /indexnow-key.txt to confirm URL submissions come from this site. The
 * site manager sends the same INDEXNOW_KEY with each submission.
 */
export function indexNowKey(value: string | undefined): string | null {
  const key = value?.trim();
  return key && /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : null;
}
