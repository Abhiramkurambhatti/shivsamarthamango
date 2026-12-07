import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Contact the farm", "Contact Shewale Agro Farm about mango availability and orders.", "/contact");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
