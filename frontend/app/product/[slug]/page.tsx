import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/products";
import ProductDetail from "./ProductDetail";

type Props = {params: Promise<{slug:string}>};

export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const product = (await getProducts()).find(item => item.slug === slug);
  if (!product) return {};
  return pageMetadata(product.name, product.description || product.name, "/product/" + slug);
}

export default async function ProductPage({params,searchParams}: Props & {searchParams:Promise<{preview?:string}>}) {
  const {slug} = await params;
  const product = (await getProducts()).find(item => item.slug === slug);
  if (!product) notFound();
  const data = {"@context":"https://schema.org","@type":"Product",name:product.name,
    description:product.description, sku:product.slug, image:product.image_url,
    offers:{"@type":"Offer",price:product.price,priceCurrency:"INR",
      availability:product.stock_quantity > 0 ? "https://schema.org/InStock":"https://schema.org/OutOfStock"}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/><ProductDetail preview={slug==="devgad-hapus-alphonso" && (await searchParams).preview==="3d"} p={product}/></>;
}
