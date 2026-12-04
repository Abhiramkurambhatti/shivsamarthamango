import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("The Alphonso story", "Explore the Devgad mango through a scrolling visual story.", "/mango-experience");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
