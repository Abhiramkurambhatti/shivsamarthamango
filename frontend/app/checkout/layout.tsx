import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Checkout", "Confirm your delivery address and mango order.", "/checkout", true);

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
