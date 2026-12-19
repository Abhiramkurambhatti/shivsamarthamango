import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getProducts, packUnits } from "@/lib/products";
import { KajuProduct } from "@/app/kaju/Kaju";
import ProductDetail from "./ProductDetail";

type Props = {params: Promise<{slug:string}>};

export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const product = (await getProducts()).find(item => item.slug === slug);
  if (!product) return {};
  return pageMetadata(product.name, product.description || product.name, "/product/" + slug);
}

export default async function ProductPage({params}: Props) {
  const {slug} = await params;
  const products = await getProducts();
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const siblings = products.filter(item => item.category === "kaju" && item.id !== product.id &&
    item.name.trim().toLowerCase() === product.name.trim().toLowerCase());
  const data = {"@context":"https://schema.org","@type":"Product",name:product.name,
    description:product.description, sku:product.slug, image:product.image_url,
    offers:{"@type":"Offer",price:product.mango_ranges ? product.unit_prices?.dozen : (product.unit_prices?.[packUnits(product)[0]] ?? product.price),priceCurrency:"INR",
      availability:product.stock_quantity > 0 ? "https://schema.org/InStock":"https://schema.org/OutOfStock"}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>{product.category === "kaju" ? <KajuProduct key={slug} packs={[product, ...siblings]} detail/> : <ProductDetail p={product}/>}</>;
}
