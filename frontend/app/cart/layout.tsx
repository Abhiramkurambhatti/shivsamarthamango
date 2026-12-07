import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Your mango cart", "Review mango quantities and pack prices.", "/cart", true);

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
