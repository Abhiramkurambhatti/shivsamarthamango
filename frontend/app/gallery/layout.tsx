import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Farm photo gallery", "Explore our orchard, harvest and photographs of visits with Shri Shivraj Singh Chouhan and other distinguished guests.", "/gallery");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
