import type { Metadata } from "next";

export const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL;
export function pageMetadata(title: string, description: string, path: string, privatePage = false): Metadata {
  const url = siteOrigin ? new URL(path, siteOrigin).href : undefined;
  return {
    title: title + " | Shiv Samarth Hapus", description,
    alternates: url ? {canonical: url} : undefined,
    openGraph: {title, description, url, siteName: "Shiv Samarth Hapus"},
    robots: privatePage ? {index: false, follow: false} : undefined,
  };
}
