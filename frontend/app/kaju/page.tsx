import { getProducts } from "@/lib/products";
import { pageMetadata, siteOrigin } from "@/lib/seo";
import { KajuCollection } from "./Kaju";

const meta = pageMetadata("Premium Konkan Kaju", "Explore cashews from Shiv Samarth Hapus, compare pack sizes and order online.", "/kaju");
export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, images: [new URL("/images/kaju/branch.webp", siteOrigin || "https://shivsamarthhapus.vercel.app").href] },
};

export default async function KajuPage() {
  const products = await getProducts();
  return <KajuCollection products={products.filter(p => p.category === "kaju")} />;
}
