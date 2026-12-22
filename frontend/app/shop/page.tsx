import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Shop mangoes", "Choose a mango variety by individual fruit weight for delivery in Maharashtra.", "/shop");

import { loadCatalogue } from "@/lib/products";
import ShopClient from "@/components/ShopClient";

export default async function Shop() {
  const products = await loadCatalogue().catch(() => null);
  return <ShopClient unavailable={!products} products={products?.filter(p => p.category !== "kaju") ?? []} />;
}
