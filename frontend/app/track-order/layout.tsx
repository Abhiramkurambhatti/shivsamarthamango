import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Track an order", "Check dispatch and delivery status using your order details.", "/track-order", true);

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
