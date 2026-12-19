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
  mango_ranges?: {low:number; high:number; active:boolean; price:number|null}[] | null;
  available_units?: string[];
  unit_prices?: Record<string, number>;
  is_featured: boolean;
  is_active?: boolean;
};

export async function getProducts(): Promise<Product[]> {
 try { const r=await fetch(`${API_URL}/products/`,{cache:"no-store"}); if(!r.ok) return []; const d=await r.json(); const products: Product[] = d.results || d;
 return products.filter(p => p.category === "kaju" || p.category === "gift" ||
   (p.mango_ranges?.some(r => r.active && r.price) && p.available_units?.includes("dozen") && Number(p.unit_prices?.dozen) > 0))
   .map(p => p.mango_ranges ? {...p, description:p.description?.replace(/\d+\s*[–-]\s*\d+ g per mango\.?/i, ""), description_mr:p.description_mr?.replace(/प्रति आंबा \d+[–-]\d+ ग्रॅम\.?/, "")} : p)
   .map(product => /^ratnagiri (hapus|alphonso|mango)$/i.test(product.name.trim())
   ? { ...product, name: /hapus|alphonso/i.test(product.name) ? "Alphonso" : "Mango", name_mr: /hapus|alphonso/i.test(product.name) ? "हापूस" : "आंबा" }
   : product); } catch { return []; }
}
import { API_URL } from "./config";
