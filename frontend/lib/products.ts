export type Product = {
  id: number;
  name: string;
  name_mr?: string;
  slug: string;
  category?: string;
  description?: string;
  description_mr?: string;
  weight_kg: string | number;
  price: string | number;
  compare_at_price?: string | number | null;
  stock_quantity: number;
  image_url: string;
  images?: string[];
  available_units?: string[];
  unit_prices?: Record<string, number>;
  is_featured: boolean;
  is_active?: boolean;
};

const varieties = [
  { id: 5, slug: "payri", name: "Payri", mr: "पायरी", price: 1500, grams: "250–300", photo: "crate-straw" },
  { id: 1, slug: "devgad-hapus-alphonso", name: "Alphonso", mr: "हापूस", price: 2200, grams: "250–300", photo: "devgad-hapus" },
  { id: 6, slug: "ratna", name: "Ratna", mr: "रत्ना", price: 1200, grams: "300–350", photo: "crate-straw" },
  { id: 3, slug: "kesar-mango", name: "Kesar", mr: "केसर", price: 1200, grams: "250–300", photo: "kesar-mango" },
];

const fallback: Product[] = varieties.map(v => ({
  id: v.id, slug: v.slug, name: v.name, name_mr: v.mr,
  description: `${v.grams} g per mango.`, description_mr: `प्रति आंबा ${v.grams} ग्रॅम.`,
  category: v.name === "Alphonso" ? "hapus" : "other",
  weight_kg: v.name === "Ratna" ? 3.9 : 3.3, price: v.price,
  available_units: ["dozen", "box", "kg", "grams"], unit_prices: { dozen: v.price },
  stock_quantity: 0, image_url: `/images/${v.photo}.jpg`,
  is_active: true, is_featured: true,
}));
export async function getProducts(): Promise<Product[]> {
 try { const r=await fetch(`${API_URL}/products/`,{cache:"no-store"}); if(!r.ok) return fallback; const d=await r.json(); return d.results || d; } catch { return fallback; }
}
import { API_URL } from "./config";
export { fallback };
