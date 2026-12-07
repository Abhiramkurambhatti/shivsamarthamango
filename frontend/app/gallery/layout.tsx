import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Farm photo gallery", "See the orchard, harvest and mango packing in photographs.", "/gallery");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
