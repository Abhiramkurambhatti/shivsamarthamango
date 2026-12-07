import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Konkan Heritage · Shiv Samarth Devgad Hapus",
  description: "Explore southern Konkan through seven illustrated stories of sea forts, homes, festivals, Malvani food and orchard life.",
  icons: { icon: "/gallery/icon.png" },
};

export default function HeritageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
