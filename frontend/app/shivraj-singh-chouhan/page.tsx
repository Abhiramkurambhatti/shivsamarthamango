import { pageMetadata } from "@/lib/seo";
import Visit from "./Visit";

export const metadata = pageMetadata("Shri Shivraj Singh Chouhan’s visit", "Three photographs from the Shewale family’s meeting with Shri Shivraj Singh Chouhan and the presentation of their Devgad Alphonso mangoes.", "/shivraj-singh-chouhan");

export default function Page() {
  return <Visit />;
}
