"use client";

import { useState } from "react";
import ShopFilm from "./ShopFilm";
import styles from "./ShopFilm.module.css";
import PincodeEstimator from "./PincodeEstimator";
import { Phone, Check } from "lucide-react";
import { useStore } from "./StoreProvider";
import ProductCard from "./ProductCard";
import VarietyVisual from "./VarietyVisual";
import { packUnits, packLabel, type Product } from "@/lib/products";
import { BUSINESS_PHONE } from "@/lib/config";

export default function ShopClient({ products, unavailable }: { products: Product[]; unavailable: boolean }) {
  const mr = useStore().lang === "mr";
  const [slug, setSlug] = useState("");
  const selected = products.find(p => p.slug === slug) || products[0];
  return <main className="farm-orders">
    <ShopFilm mr={mr}/>
    <section className="container desk-selection" id="harvest-list">
      <h2>{mr ? "१. आंब्याचा वाण निवडा" : "1. Choose your mango"}</h2>
      <p style={{fontSize:14, marginBottom:16}}>{mr ? "इतर वाणांची चौकशी करा — तोतापुरी, दशहरी, लंगडा" : "Ask about other varieties — Totapuri, Dasheri and Langra"}</p>
          <div className="desk-varieties" role="group" aria-label={mr ? "आंब्याचे वाण" : "Mango varieties"}>
        {products.map(p => {
          const unit = packUnits(p)[0] || "dozen";
          const price = p.unit_prices?.[unit];
          return <button key={p.slug} aria-pressed={selected?.slug === p.slug} onClick={() => {
          setSlug(p.slug);
          requestAnimationFrame(() => { const heading = document.getElementById("pack-options-title"); heading?.focus({preventScroll:true}); heading?.scrollIntoView({block:"center", behavior:"instant"}); });
        }}>
          <span className="desk-thumb"><VarietyVisual p={p} mr={mr}/></span>
          <span className="desk-choice"><strong>{mr ? p.name_mr || p.name : p.name}</strong>{selected?.slug === p.slug && <Check size={18}/>}</span>
          {price && <span>{p.mango_ranges && (mr ? "सुरुवात " : "From ")}₹{price.toLocaleString("en-IN")} / {packLabel(p, unit, mr)}</span>}
          <small className={styles.stock}>{p.stock_quantity > 0 ? (mr ? "उपलब्ध" : "In stock") : (mr ? "उपलब्धता विचारा" : "Enquire about availability")}</small>
        </button>})}
      </div>
      {selected ? <ProductCard key={selected.slug} p={selected} orderDesk /> : unavailable ? <p className="catalog-retry" role="status">{mr ? "आंब्यांची माहिती लोड झाली नाही." : "We couldn’t load the mango varieties."} <button onClick={() => window.location.reload()}>{mr ? "पुन्हा प्रयत्न करा" : "Try again"}</button></p> : <p>{mr ? "सध्या वाण उपलब्ध नाहीत." : "No varieties are currently listed."}</p>}
      <details className="shop-delivery"><summary>{mr ? "माझ्या पिनकोडवर डिलिव्हरी मिळेल का?" : "Can you deliver to my PIN code?"}</summary><PincodeEstimator /></details>
    </section>
    <footer className={styles.close}>
      <div><h2>{mr ? "आंबा निवडा" : "Choose your mango"}</h2>
        <a href={selected ? "#pack-selection" : "#harvest-list"}>{mr ? "वजन पाहा" : "View mango weights"} ↗</a>
      </div>
      <a href={`tel:${BUSINESS_PHONE.replace(/\s/g,"")}`}><Phone size={18}/>{mr ? "बागेशी संपर्क" : "Call the farm"} · {BUSINESS_PHONE}</a>
    </footer>
  </main>;
}
