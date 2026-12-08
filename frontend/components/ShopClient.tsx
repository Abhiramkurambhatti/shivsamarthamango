"use client";

import { useState } from "react";
import Image from "next/image";
import PincodeEstimator from "./PincodeEstimator";
import { Phone, Check } from "lucide-react";
import { useStore } from "./StoreProvider";
import ProductCard from "./ProductCard";
import VarietyVisual from "./VarietyVisual";
import type { Product } from "@/lib/products";
import { BUSINESS_PHONE } from "@/lib/config";

export default function ShopClient({ products }: { products: Product[] }) {
  const mr = useStore().lang === "mr";
  const [slug, setSlug] = useState("");
  const selected = products.find(p => p.slug === slug) || products[0];
  return <main className="farm-orders">
    <header className="farm-orders-head"><div className="container">
      <div><p>{mr ? "शेवाळे ॲग्रो फार्म · नारिंग्रे" : "Shewale Agro Farm · Naringre"}</p>
        <h1>{mr ? "आंबे मागवा" : "Order your mangoes"}</h1>
        <p>{mr ? "आंबा आणि प्रमाण निवडा. मग आम्हाला व्हॉट्सॲपवर संदेश पाठवा." : "Choose your mango and pack size, then send us your order on WhatsApp."}</p>
      </div>
      <a href={`tel:${BUSINESS_PHONE.replace(/\s/g,"")}`}><Phone size={20}/><span>{mr ? "मदत हवी? फोन करा" : "Need help? Call the farm"}<strong>{BUSINESS_PHONE}</strong></span></a>
    </div><div className="shop-harvest-photo"><Image src="/images/mango-table-1800.jpg" alt={mr ? "ताटात मांडलेले आंबे आणि कापलेल्या फोडी" : "Whole mangoes and a freshly cut mango cheek on a steel plate"} fill sizes="(max-width: 700px) 100vw, 36vw" priority /></div></header>
    <section className="container desk-selection" id="harvest-list">
      <h2>{mr ? "१. आंब्याचा वाण निवडा" : "1. Choose your mango"}</h2>
      <div className="desk-varieties" role="group" aria-label={mr ? "आंब्याचे वाण" : "Mango varieties"}>
        {products.map(p => <button key={p.slug} aria-pressed={selected?.slug === p.slug} onClick={() => {
          setSlug(p.slug);
          requestAnimationFrame(() => { const heading = document.getElementById("pack-options-title"); heading?.focus({preventScroll:true}); heading?.scrollIntoView({block:"center", behavior:"instant"}); });
        }}>
          <span className="desk-thumb"><VarietyVisual p={p} mr={mr}/></span>
          <span className="desk-choice"><strong>{mr ? p.name_mr || p.name : p.name}</strong>{selected?.slug === p.slug && <Check size={18}/>}</span>
          {p.unit_prices?.dozen && <span>₹{p.unit_prices.dozen.toLocaleString("en-IN")} / {mr ? "डझन" : "dozen"}</span>}
        </button>)}
      </div>
      {selected ? <ProductCard key={selected.slug} p={selected} orderDesk /> : <p>{mr ? "सध्या वाण उपलब्ध नाहीत." : "No varieties are currently listed."}</p>}
      <details className="shop-delivery"><summary>{mr ? "माझ्या पिनकोडवर डिलिव्हरी मिळेल का?" : "Can you deliver to my PIN code?"}</summary><PincodeEstimator /></details>
    </section>
  </main>;
}
