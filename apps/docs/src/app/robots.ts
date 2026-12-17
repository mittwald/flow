import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/llms/siteUrls";
import { crawlExcludedPrefixes } from "@/lib/seo/crawlExclusions";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...crawlExcludedPrefixes],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
