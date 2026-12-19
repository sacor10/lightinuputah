export const normalizeContentfulUrl = (url: string): string =>
  url.startsWith('http') ? url : `https:${url}`;
