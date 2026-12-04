import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Founder's story", "Meet the grower behind Shiv Samarth Devgad Hapus.", "/story");

export default function Layout({children}: {children: React.ReactNode}) {
  return children;
}
