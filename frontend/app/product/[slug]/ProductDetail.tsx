"use client";
import { useMangoWeight } from "@/components/MangoWeight";

import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { WHATSAPP_NUMBER } from "@/lib/config";
import { ShoppingCart, Award, CheckCircle2, ShieldCheck, ArrowLeft, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { profiles, varietyImage } from "@/lib/varietyVisuals";
import VarietyVisual from "@/components/VarietyVisual";
import ProductImageSlider from "@/components/ProductImageSlider";

export default function ProductDetail({ p }: { p: any }) {
  const s = useStore();
  const isMr = s.lang === "mr";

  const cover = varietyImage(p) || p.image_url;
  const packing = p.slug === "devgad-hapus-alphonso" ? ["/images/gallery-edited/season-5-800.webp"] : [];
  const photos = Array.from(new Set<string>([cover, ...packing, ...(p.images || [])].filter(Boolean)));

  const [added, setAdded] = useState(false);
  const {selector, inquiry, askLabel, unit, currentPrice, currentUnitLabel, orderLabel, fruitRange} = useMangoWeight(p, isMr);

  const priceText = inquiry ? (isMr ? "दर विचारा" : "Ask for price") : "₹" + currentPrice.toLocaleString("en-IN");
  const handleAddToCart = () => {
    if (inquiry || p.stock_quantity <= 0) return;
    s.add({...p, fruitRange}, unit, currentPrice, orderLabel);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(inquiry || (
    isMr
      ? `नमस्कार! मला शिवसमर्थ देवगड बागेतून "${p.name_mr || p.name}" - ${orderLabel} (दर: ₹${currentPrice.toLocaleString("en-IN")}) थेट व्हॉट्सॲपवर १-क्लिक ऑर्डर करायचे आहे. कृपया बँक / UPI तपशील पाठवा.`
      : `Hello! I would like to order "${p.name}" - ${orderLabel} (₹${currentPrice.toLocaleString("en-IN")}) direct from Devgad farm. Please share payment details.`
  ))}`;

  return (
    <main className="container section" style={{ paddingBottom: 60, maxWidth: 1100 }}>
      <div style={{ marginBottom: 20 }}>
        <Link href="/shop" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>
          <ArrowLeft size={16} /> {isMr ? "मागे (सर्व उत्पादने)" : "Back to All Products"}
        </Link>
      </div>

      <div className="story-grid" style={{ alignItems: "start", gap: 44 }}>
        {/* Left Column: Interactive Product Photo Slider */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              borderRadius: 24,
              overflow: "hidden",
              border: "1.5px solid rgba(200, 154, 75, 0.35)",
              background: "#fff",
              boxShadow: "0 14px 40px rgba(0,0,0,0.06)",
              position: "relative",
            }}
          >
            {p.slug === "ratna" && !varietyImage(p) ? <div className="detail-placeholder"><VarietyVisual p={p} mr={isMr}/><span>{isMr ? "रत्ना आंबा" : "Ratna mango"}</span></div> : <ProductImageSlider
              images={photos}
              fallbackImage={p.image_url || "/images/devgad-hapus.jpg"}
              alt={p.name}
              aspectRatio="4 / 3"
            />}
            <div
              style={{
                position: "absolute",
                top: 14,
                left: 14,
                background: "rgba(23, 43, 32, 0.9)",
                color: "#ecd599",
                padding: "5px 12px",
                borderRadius: 8,
                fontSize: 11,
                fontWeight: 700,
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(200, 154, 75, 0.4)",
                pointerEvents: "none",
                zIndex: 4,
              }}
            >
              🍃 {isMr ? "अस्सल देवगड नारिंग्रे बाग" : "100% Genuine Devgad Farm"}
            </div>
          </div>
        </div>

        <div>
          <div className="eyebrow" style={{ color: "var(--gold-text)" }}>
            {isMr ? "॥ शिवसमर्थ देवगड हापूस ॥" : "Shiv Samarth Devgad Hapus"}
          </div>
          <h1 className="serif" style={{ fontSize: "clamp(30px, 4vw, 42px)", margin: "8px 0 12px", color: "var(--green)" }}>
            {isMr && p.name_mr ? p.name_mr : p.name}
          </h1>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
            <span className="pill" style={{ background: "rgba(33, 70, 56, 0.1)", color: "var(--green)" }}>
              ✓ {isMr ? "१००% सेंद्रिय व नैसर्गिक" : "100% Organic & Natural"}
            </span>
            <span className="pill" style={{ background: "rgba(200, 154, 75, 0.15)", color: "var(--gold-text)" }}>
              ✓ {isMr ? "GI Tag प्रमाणित" : "GI Tag Certified"}
            </span>
          </div>

          {selector}

          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 18 }}>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: inquiry ? 20 : 34, fontWeight: 800, color: "var(--green)" }}>
              {priceText}
            </span>
            <span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 600 }}>/ {currentUnitLabel}</span>
          </div>

          <p className="story-copy" style={{ fontSize: 15, lineHeight: 1.8, marginBottom: 20 }}>
            {profiles[p.slug]?.[isMr ? "mr" : "en"]} {isMr && p.description_mr ? p.description_mr : p.description}
          </p>

          <div style={{ padding: "14px 18px", background: "var(--soft)", borderRadius: 14, marginBottom: 24, fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700, color: "var(--green)", marginBottom: 4 }}>
              {isMr ? "✓ नारिंग्रे, देवगड बागेतून थेट पाठवणी" : "✓ Direct Dispatch from Naringre, Devgad"}
            </div>
            {isMr
              ? "पारंपरिक गवताच्या आडीत पिकवून सुरक्षित बॉक्समध्ये थेट आपल्या दारात पोहोचवले जाईल."
              : "Naturally straw-ripened and dispatched in specialized protective packaging directly to your home."}
          </div>

          <div className="actions" style={{ gap: 14, display: "flex", flexWrap: "wrap" }}>
            <button
              className="btn gold" data-added={added}
              disabled={!!inquiry || p.stock_quantity <= 0} onClick={handleAddToCart}
              style={{ padding: "14px 28px", fontSize: 15, display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}
              <span>{added ? (isMr ? "जोडले! ✓" : "Added! ✓") : (isMr ? `कार्टमध्ये जोडा` : `Add to Cart`)}</span>
            </button>

            <a
              className="btn secondary"
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "14px 24px",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(28, 155, 88, 0.12)",
                border: "1.5px solid #1c9b58",
                color: "#136c36",
                textDecoration: "none",
                fontWeight: 700,
                borderRadius: 12,
              }}
            >
              <span>💬</span>
              <span>{inquiry ? askLabel : isMr ? "व्हॉट्सॲपवर १-क्लिक ऑर्डर" : "1-Click WhatsApp Order"}</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
