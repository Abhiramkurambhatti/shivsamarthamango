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

export function packUnits(p: Product) {
  if (p.category === "gift") return p.available_units?.length ? p.available_units : ["box"];
  if (p.mango_ranges != null || !["hapus", "other"].includes(p.category || "")) return [];
  return (p.available_units || []).filter(unit =>
    ["box", "dozen", "grams", "kg"].includes(unit) && Number(p.unit_prices?.[unit]) > 0
  );
}

export function packLabel(p: Product, unit: string, mr: boolean) {
  const labels: Record<string, string> = {
    box: p.weight_kg + (mr ? " किलो पेटी" : " kg box"),
    dozen: mr ? "१२ आंबे" : "12 mangoes",
    grams: mr ? "५०० ग्रॅम" : "500 g",
    kg: mr ? "१ किलो" : "1 kg"
  };
  return labels[unit] || unit;
}

export async function loadCatalogue(): Promise<Product[]> {
 const response = await fetch(`${API_URL}/products/`, {cache:"no-store"});
 if (!response.ok) throw new Error("Catalogue unavailable");
 const data = await response.json();
 const products: Product[] = data.results ?? data;
 return products.filter(p => p.category === "kaju" || packUnits(p).length > 0 ||
   (p.mango_ranges?.some(r => r.active && r.price) && p.available_units?.includes("dozen") && Number(p.unit_prices?.dozen) > 0))
   .map(p => p.mango_ranges ? {...p, description:p.description?.replace(/\d+\s*[–-]\s*\d+ g per mango\.?/i, ""), description_mr:p.description_mr?.replace(/प्रति आंबा \d+[–-]\d+ ग्रॅम\.?/, "")} : p)
   .map(product => /^ratnagiri (hapus|alphonso|mango)$/i.test(product.name.trim())
   ? { ...product, name: /hapus|alphonso/i.test(product.name) ? "Alphonso" : "Mango", name_mr: /hapus|alphonso/i.test(product.name) ? "हापूस" : "आंबा" }
   : product);
}

export function getProducts() {
  return loadCatalogue().catch(() => []);
}
import { API_URL } from "./config";
