"use client";
import { seasonPhotos, photoSources, SeasonFilm } from "@/components/SeasonMedia";

import { VisitFeature } from "./VisitFeature";
import { OrchardHighlights } from "@/components/OrchardStory";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Award, Sprout, MapPin, Sparkles } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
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

export default function HomeClient({ packs, guides, unavailable }: { unavailable: boolean; packs: PetiOption[]; guides: GuideEntry[] }) {
  const s = useStore();
  const lang = (s.lang === "mr" ? "mr" : "en") as Language;
  const t = translations[lang];
  const isMr = lang === "mr";

  const dignitariesList = [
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

      <VisitFeature />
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
        <div className="container harvest-invite">
          <img src="/images/mango-table-800.jpg" srcSet="/images/mango-table-800.jpg 800w, /images/mango-table-1800.jpg 1800w"
            sizes="(max-width:760px) 95vw, 560px" loading="lazy" width="800" height="597"
            alt={isMr ? "ताजे आंबे आणि हापूसच्या फोडी" : "Fresh mangoes and sliced Alphonso on a plate"} />
          <div>
            <div className="eyebrow">{t.products.eyebrow}</div>
            <h2>{isMr ? "बागेतून तुमच्या घरी" : "Mangoes from our orchard"}</h2>
            <p>{t.products.lead}</p>
            <Link className="btn primary" href="/shop#harvest-list">{t.products.viewAll} <ArrowRight size={18}/></Link>
          </div>
        </div>
      </section>

      <PetiArrival mr={isMr} />

      {/* 3. INTERACTIVE PETI CUSTOMIZER & UNBOXING SELECTOR */}
      <section id="build-your-peti" tabIndex={-1} className="section" style={{ scrollMarginTop: 85, background: "var(--bg)", paddingTop: 50, paddingBottom: 50 }}>
        <div className="container">
          {unavailable && <p role="status" className="catalog-retry">{isMr ? "पेट्यांची माहिती लोड झाली नाही." : "We couldn’t load the peti options."} <button onClick={() => window.location.reload()}>{isMr ? "पुन्हा प्रयत्न करा" : "Try again"}</button></p>}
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

          <div className="dignitary-grid remaining-guests">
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
            <figure className="heritage-image">
              <img src="/images/konkan/forts-600.webp" srcSet="/images/konkan/forts-600.webp 600w, /images/konkan/forts-1500.webp 1500w"
                sizes="(max-width:900px) 90vw, 540px" width="600" height="338" loading="lazy"
                alt={isMr ? "समुद्राकडून दिसणारा विजयदुर्ग" : "Vijaydurg Fort across the water"} />
              <figcaption>
                <strong>{isMr ? "विजयदुर्ग, सिंधुदुर्ग" : "Vijaydurg Fort, Sindhudurg"}</strong>
                <small><a href="https://commons.wikimedia.org/wiki/File:Vijaydurg_Fort.jpg">Karanjmahajan</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>
              </figcaption>
            </figure>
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
                <img {...photoSources(photo)} className="season-photo" width={photo.width} height={photo.height}
                  sizes={photo.width > photo.height
                    ? "(max-width: 640px) 94vw, (max-width: 1100px) 62vw, 540px"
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
