import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Orchard farming", "Explore the farm and its mango-growing practices.", "/farming");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
