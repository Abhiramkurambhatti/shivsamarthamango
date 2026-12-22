import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";
import { getProducts } from "@/lib/products";
import { stories } from "./heritage/stories";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteOrigin) return [];
  const paths = ["/","/shop","/kaju","/story","/heritage","/gallery","/shivraj-singh-chouhan","/farming","/contact","/mango-experience",
    ...stories.map(s=>"/heritage/"+s.slug), ...(await getProducts()).map(p=>"/product/"+p.slug)];
  return paths.map(path=>({url:new URL(path,siteOrigin).href}));
}
