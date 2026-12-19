import { API_URL } from "@/lib/config";
import { getProducts } from "@/lib/products";
import HomeClient from "@/components/HomeClient";

export default async function Home() {
  const [products, content] = await Promise.all([
    getProducts(),
    fetch(`${API_URL}/homepage/`, {cache:"no-store"}).then(r => {
      if (!r.ok) throw new Error("Homepage settings unavailable");
      return r.json();
    }).catch(() => ({packs: [], guides: []})),
  ]);
  return <HomeClient products={products.filter(p => p.category !== "kaju")} packs={content.packs} guides={content.guides} />;
}
