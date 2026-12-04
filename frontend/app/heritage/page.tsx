import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Konkan heritage", "Explore the architecture, coast and culture of Konkan.", "/heritage");

import Heritage from "./Heritage";

export default function HeritagePage() {
  return <Heritage />;
}
