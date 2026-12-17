import type { MetadataRoute } from "next";
import { getAllDocPages } from "@/lib/llms/docPages";
import { SITE_URL, pagePath } from "@/lib/llms/siteUrls";
import { isCrawlExcluded } from "@/lib/seo/crawlExclusions";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = getAllDocPages()
    .map((page) => pagePath(page.segments))
    .filter((path) => !isCrawlExcluded(path));

  return [
    { url: SITE_URL },
    ...paths.map((path) => ({ url: `${SITE_URL}${path}` })),
  ];
}
