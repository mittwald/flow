/**
 * Path prefixes search engines may not crawl. `robots.ts` disallows them and
 * `sitemap.ts` leaves them out, so the two never contradict each other.
 *
 * Trial: the component and template pages, their Markdown copies included, stay
 * out of search-engine crawling. The `/components` overview stays crawlable.
 */
export const crawlExcludedPrefixes = [
  "/components/",
  "/raw/components/",
  "/templates/",
  "/raw/templates/",
] as const;

export const isCrawlExcluded = (path: string): boolean =>
  crawlExcludedPrefixes.some((prefix) => path.startsWith(prefix));
