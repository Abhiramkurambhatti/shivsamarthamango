"use client";
import { seasonPhotos, photoSources, SeasonFilm } from "@/components/SeasonMedia";

import { useState } from "react";
import { OrchardHighlights } from "@/components/OrchardStory";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Award, Sprout, MapPin, Sparkles } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import VarietyVisual from "./VarietyVisual";
import ProductCard from "@/components/ProductCard";
import Hero3DScrollytelling from "./Hero3DScrollytelling";
import BrandPreloader from "./BrandPreloader";
import OrchardFilm from "./OrchardFilm";
import { FarmCollections } from "@/app/kaju/Kaju";
import PetiArrival from "@/components/PetiArrival";

import PetiCustomizer, { type PetiOption } from "@/components/PetiCustomizer";
import PincodeEstimator from "@/components/PincodeEstimator";
import MangoComparison, { type GuideEntry } from "@/components/MangoComparison";
import CustomerReviews from "@/components/CustomerReviews";
import { translations, Language } from "@/lib/translations";

export default function HomeClient({ products, packs, guides }: { products: any[]; packs: PetiOption[]; guides: GuideEntry[] }) {
  const s = useStore();
  const lang = (s.lang === "mr" ? "mr" : "en") as Language;
  const t = translations[lang];
  const isMr = lang === "mr";

  const [selectedSlug, selectVariety] = useState("payri");
  const varietyOrder = ["payri", "devgad-hapus-alphonso", "ratna", "kesar-mango"];
  const varieties = products.slice().sort((a, b) => {
    const rank = (slug: string) => varietyOrder.includes(slug) ? varietyOrder.indexOf(slug) : varietyOrder.length;
    return rank(a.slug) - rank(b.slug);
  });
  const selected = varieties.find(p => p.slug === selectedSlug) ?? varieties[0];

  const dignitariesList = [
    {
      img: "/images/trust-shivraj.jpg",
      width: 1200, height: 1600,
      name: t.dignitaries.dignitary1Name,
      role: t.dignitaries.dignitary1Role,
      desc: t.dignitaries.dignitary1Desc,
    },
    {
      img: "/images/trust-rijiju.jpg",
      width: 1194, height: 1351,
      name: t.dignitaries.dignitary2Name,
      role: t.dignitaries.dignitary2Role,
      desc: t.dignitaries.dignitary2Desc,
    },
    {
      img: "/images/trust-mohol.jpg",
      width: 1200, height: 1600,
      name: t.dignitaries.dignitary3Name,
      role: t.dignitaries.dignitary3Role,
      desc: t.dignitaries.dignitary3Desc,
    },
    {
      img: "/images/trust-police.jpg",
      width: 1200, height: 1600,
      name: t.dignitaries.dignitary4Name,
      role: t.dignitaries.dignitary4Role,
      desc: t.dignitaries.dignitary4Desc,
    },
  ];

  return (
    <main>
      <BrandPreloader />
      <OrchardFilm />
      <div className="orchard-seals">
        <ul className="container">
          {([{icon:MapPin,label:t.hero.trust1},{icon:Leaf,label:t.hero.trust2},{icon:Sprout,label:t.hero.trust3},{icon:Award,label:t.hero.trust4}]).map(({icon:Icon,label}) => {
            return <li key={label}><span aria-hidden="true"><Icon size={25} strokeWidth={1.7}/></span>{label}</li>;
          })}
        </ul>
      </div>

      <section id="founder-story" className="packing-founder" aria-labelledby="founder-heading">
        <div className="container founder-spread">
          <figure>
            <img loading="lazy" decoding="async" width="1200" height="1600" src="/images/founder-orchard.jpg" alt={isMr ? "बागेत आंबे पाहताना संस्थापक" : "The founder inspecting mangoes in the orchard"} />
            <figcaption><div className="founder-name">MR. RAHULE RAMCHANDRA SHEWALE</div><strong>{t.founder.founderTitle}</strong><span>{t.founder.farmTitle}</span></figcaption>
          </figure>
          <div className="founder-letter">
            <h2 id="founder-heading">{t.founder.eyebrow}</h2>
            <blockquote>“{t.founder.quote}”</blockquote>
            <Link href="/story">{t.hero.storyBtn} <ArrowRight size={17} /></Link>
          </div>
        </div>
      <OrchardHighlights mr={isMr}/>
      </section>



      <Hero3DScrollytelling />

      {/* 7. PRODUCTS CATALOG */}
      <section className="section" id="products-catalog">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t.products.eyebrow}</div>
              <h2>{isMr ? "तुमचा आंबा निवडा" : "Choose your mangoes"}</h2>
              <p>{t.products.lead}</p>
            </div>
            <Link className="btn secondary" href="/shop">
              {t.products.viewAll} <ArrowRight size={16} />
            </Link>
          </div>

          <p style={{fontSize:14, marginBottom:16}}>{isMr ? "इतर वाणांची चौकशी करा — तोतापुरी, दशहरी, लंगडा" : "Ask about other varieties — Totapuri, Dasheri and Langra"}</p>
          <div className="packing-options" role="group" aria-label={isMr ? "आंब्याचे प्रकार" : "Mango varieties"}>
            {varieties.map(p => (
              <button type="button" key={p.slug} aria-pressed={selected?.slug === p.slug} onClick={() => selectVariety(p.slug)}>
                <span className="cultivar-thumb"><VarietyVisual p={p} mr={isMr} /></span>
                <strong>{isMr ? p.name_mr || p.name : p.name}</strong>
                {p.available_units?.includes("dozen") && <span>{p.mango_ranges && (isMr ? "सुरुवात " : "From ")}₹{Number(p.unit_prices?.dozen).toLocaleString("en-IN")} / {isMr ? "१२ आंबे" : "12 mangoes"}</span>}
              </button>
            ))}
          </div>
          {selected && <ProductCard key={selected.slug} p={selected} packingTable />}
        </div>
      </section>

      <PetiArrival mr={isMr} />

      {/* 3. INTERACTIVE PETI CUSTOMIZER & UNBOXING SELECTOR */}
      <section id="build-your-peti" tabIndex={-1} className="section" style={{ scrollMarginTop: 85, background: "var(--bg)", paddingTop: 50, paddingBottom: 50 }}>
        <div className="container">
          <PetiCustomizer packs={packs} delivery={<PincodeEstimator />} />
        </div>
      </section>

      {/* 5. DIGNITARIES & VIP TRUST SHOWCASE */}
      <section className="section" style={{ background: "var(--bg)", borderBottom: "1px solid var(--line)" }}>
        <div className="container">
          <div className="section-head-center">
            <div className="eyebrow">{t.dignitaries.eyebrow}</div>
            <h2>{t.dignitaries.title}</h2>
            <p>{t.dignitaries.lead}</p>
          </div>

          <div className="dignitary-grid">
            {dignitariesList.map((d, idx) => (
              <div key={idx} className="dignitary-card">
                <div className="dignitary-img">
                  <img src={d.img} width={d.width} height={d.height} alt={d.name} />
                </div>
                <div className="dignitary-body">
                  <h4>{d.name}</h4>
                  <div className="dignitary-role">{d.role}</div>
                  <p className="dignitary-desc">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DEVGAD VS OTHER MANGOES COMPARISON GUIDE */}
      <FarmCollections />
      <MangoComparison guides={guides} />

      {/* 9. ORGANIC FARMING & NATURAL PRACTICES */}
      <section className="section" id="naringre-orchard">
        <div className="container" id="orchard-practices">
          <div className="section-head-center">
            <div className="eyebrow">{t.farming.eyebrow}</div>
            <h2>{t.farming.title}</h2>
            <p>{t.farming.lead}</p>
          </div>
          <div className="farming-grid">
            <div className="farming-card">
              <div className="farming-card-header">
                <div className="farming-card-icon">
                  <MapPin size={22} />
                </div>
                <span className="farming-card-step">#01</span>
              </div>
              <h3>{t.farming.f1Title}</h3>
              <p>{t.farming.f1Desc}</p>
              <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px dashed var(--line)" }}>
                <span className="showcase-pill">
                  {isMr ? "🌊 कातळ खनिजे" : "🌊 Laterite Terroir"}
                </span>
              </div>
            </div>

            <div className="farming-card">
              <div className="farming-card-header">
                <div className="farming-card-icon">
                  <Leaf size={22} />
                </div>
                <span className="farming-card-step">#02</span>
              </div>
              <h3>{t.farming.f2Title}</h3>
              <p>{t.farming.f2Desc}</p>
              <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px dashed var(--line)" }}>
                <span className="showcase-pill">
                  {isMr ? "🌿 शून्य रसायने" : "🌿 Zero Chemicals"}
                </span>
              </div>
            </div>

            <div className="farming-card">
              <div className="farming-card-header">
                <div className="farming-card-icon">
                  <Sprout size={22} />
                </div>
                <span className="farming-card-step">#03</span>
              </div>
              <h3>{t.farming.f3Title}</h3>
              <p>{t.farming.f3Desc}</p>
              <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px dashed var(--line)" }}>
                <span className="showcase-pill">
                  {isMr ? "🌾 पेंढा आडी" : "🌾 Straw Ripened"}
                </span>
              </div>
            </div>

            <div className="farming-card">
              <div className="farming-card-header">
                <div className="farming-card-icon">
                  <Award size={22} />
                </div>
                <span className="farming-card-step">#04</span>
              </div>
              <h3>{t.farming.f4Title}</h3>
              <p>{t.farming.f4Desc}</p>
              <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px dashed var(--line)" }}>
                <span className="showcase-pill">
                  {isMr ? "🏷️ GI मानांकन" : "🏷️ GI Tag No. 497"}
                </span>
              </div>
            </div>
          </div>

          <div style={{ textAlign: "center", marginTop: 32 }}>
            <Link className="btn secondary" href="/farming">
              {isMr ? "आमच्या शेती पद्धती जाणून घ्या" : "Learn More About Our Farming"} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>





      {/* 10. CUSTOMER REVIEWS & VERIFIED TESTIMONIALS */}
      <CustomerReviews />

      {/* 11. KONKAN HERITAGE */}
      <section className="section">
        <div className="container">
          <div className="heritage">
            <div>
              <div className="eyebrow" style={{ color: "#e7c27e" }}>{t.heritage.eyebrow}</div>
              <h2 className="serif" style={{ fontSize: "clamp(28px, 3.5vw, 38px)", color: "#fff", margin: "10px 0 14px" }}>
                {t.heritage.title}
              </h2>
              <p>{t.heritage.lead}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0 18px" }}>
                <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.14)", padding: "4px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.2)" }}>
                  🏰 {isMr ? "सिंधुदुर्ग व विजयदुर्ग" : "Historic Sea Forts"}
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.14)", padding: "4px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.2)" }}>
                  🌊 {isMr ? "देवगड समुद्रकिनारा" : "Arabian Sea Terroir"}
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.14)", padding: "4px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.2)" }}>
                  🥭 {isMr ? "नारिंग्रे शेवाळे बाग" : "20-Acre Family Farm"}
                </span>
              </div>
              <div style={{ marginTop: 22 }}>
                <Link className="btn gold" href="/heritage">
                  {t.heritage.exploreBtn} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
            <div className="heritage-image" style={{ position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", bottom: 12, left: 12, right: 12, background: "rgba(16, 44, 34, 0.88)", backdropFilter: "blur(6px)", padding: "8px 14px", borderRadius: 12, color: "#fff", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid rgba(255,255,255,0.15)" }}>
                <span>📍 {isMr ? "नारिंग्रे, देवगड (सिंधुदुर्ग)" : "Naringre, Devgad (Sindhudurg)"}</span>
                <span style={{ color: "#f7d58b", fontWeight: 700 }}>३५०+ वर्षे वारसा</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FARM & HARVEST GALLERY PREVIEW */}
      <section className="section" style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t.gallery.eyebrow}</div>
              <h2>{t.gallery.title}</h2>
              <p>{t.gallery.lead}</p>
            </div>
            <Link className="btn secondary" href="/gallery">
              {isMr ? "सर्व फोटो पहा" : "View Full Gallery"} <ArrowRight size={16} />
            </Link>
          </div>

          <SeasonFilm clip="orchard" mr={isMr} />
          <div className="gallery-grid">
            {seasonPhotos.map(photo => (
              <div key={photo.id} className="gallery-card">
                <img {...photoSources(photo)} className="season-photo" style={{ objectPosition: photo.position }}
                  sizes={photo.width > photo.height
                    ? "(max-width: 640px) 125vw, (max-width: 1100px) 62vw, 540px"
                    : "(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 400px"}
                  alt={isMr ? photo.mr : photo.en} loading="lazy" decoding="async" />
                <p>{isMr ? photo.mr : photo.en}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
