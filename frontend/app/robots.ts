import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*", disallow:siteOrigin ? ["/admin","/admin-dashboard","/api/","/checkout","/cart","/track-order"] : "/"},
    sitemap:siteOrigin ? new URL("/sitemap.xml",siteOrigin).href : undefined};
}
