export const normalizeContentfulUrl = (url: string): string =>
  url.startsWith('http') ? url : `https:${url}`;

export const getOptimizedContentfulUrl = (
  url: string,
  width: number,
  quality = 80
): string => {
  const normalized = normalizeContentfulUrl(url);
  if (!normalized.includes('images.ctfassets.net')) {
    return normalized;
  }

  const [baseUrl, existingQuery] = normalized.split('?');
  const params = new URLSearchParams(existingQuery || '');
  params.set('w', String(width));
  params.set('q', String(quality));
  params.set('fm', 'webp');
  return `${baseUrl}?${params.toString()}`;
};

export const getContentfulSrcSet = (
  url: string,
  widths: readonly number[] = [400, 800, 1200, 1600],
  quality = 80
): string | undefined => {
  const normalized = normalizeContentfulUrl(url);
  if (!normalized.includes('images.ctfassets.net')) {
    return undefined;
  }

  return widths
    .map((width) => `${getOptimizedContentfulUrl(normalized, width, quality)} ${width}w`)
    .join(', ');
};
