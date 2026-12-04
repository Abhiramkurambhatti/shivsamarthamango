import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Farm administration", "Manage farm orders and the product catalogue.", "/admin-dashboard", true);

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
