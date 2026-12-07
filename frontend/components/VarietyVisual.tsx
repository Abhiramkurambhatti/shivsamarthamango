import type { Product } from "@/lib/products";
import { varietyImage } from "@/lib/varietyVisuals";

export default function VarietyVisual({ p, mr }: { p: Product; mr: boolean }) {
  const src = varietyImage(p);
  return src ? <img className="cultivar-photo" loading="lazy" decoding="async" src={src} alt={mr ? p.name_mr || p.name : p.name} /> :
    <span className="cultivar-lineage"><small>{mr ? "आमची बाग · नारिंग्रे" : "Our orchard · Naringre"}</small></span>;
}
