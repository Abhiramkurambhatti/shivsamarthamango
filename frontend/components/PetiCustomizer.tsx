"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useStore } from "./StoreProvider";
import { WHATSAPP_NUMBER } from "@/lib/config";

export interface PetiOption {
  id: number;
  nameMr: string;
  nameEn: string;
  weight: string;
  weightKg: number;
  grade: string;
  price: number;
  originalPrice: number;
  boxTypeMr: string;
  boxTypeEn: string;
  popular: boolean;
}

export default function PetiCustomizer({ packs, delivery }: { packs: PetiOption[]; delivery?: React.ReactNode }) {
  const [selectedId, setSelectedId] = useState(packs.find(pack => pack.popular)?.id);
  const selected = packs.find(pack => pack.id === selectedId) || packs[0];
  const [added, setAdded] = useState(false);
  const s = useStore();
  const isMr = s.lang === "mr";

  if (!selected) return <>{delivery}</>;

  const handleAddToCart = () => {
    s.add({
      id: -selected.id,
      name: isMr ? `देवगड हापूस - ${selected.nameMr}` : `Devgad Alphonso - ${selected.nameEn}`,
      name_mr: `देवगड हापूस - ${selected.nameMr}`,
      price: selected.price,
      weight_kg: selected.weightKg,
      image_url: "/images/devgad-hapus.jpg",
    }, "peti", selected.price, isMr ? selected.nameMr : selected.nameEn);
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  const whatsappMessage = encodeURIComponent(
    isMr
      ? `नमस्कार! मला शिवसमर्थ देवगड हापूस पेटी ऑर्डर करायची आहे:\n\n📦 प्रकार: ${selected.nameMr}\n💰 किंमत: ₹${selected.price.toLocaleString("en-IN")}\n⚖️ वजन: ${selected.weight}\n📍 बाग: नारिंग्रे, देवगड\n\nकृपया बँक / UPI तपशील व डिलिव्हरी माहिती पाठवा.`
      : `Hello! I would like to order Shiv Samarth Devgad Alphonso Mangoes:\n\n📦 Box: ${selected.nameEn}\n💰 Price: ₹${selected.price.toLocaleString("en-IN")}\n⚖️ Approx Weight: ${selected.weight}\n📍 Orchard: Naringre, Devgad\n\nPlease share payment details and delivery schedule.`
  );

  return (
    <div
      style={{
        background: "radial-gradient(ellipse at top, #1c3629 0%, #102118 60%, #0a150f 100%)",
        color: "#f8f3ea",
        borderRadius: 24,
        padding: "clamp(28px, 4vw, 44px) clamp(12px, 2.5vw, 32px)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        border: "1.5px solid rgba(200, 154, 75, 0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative Gold Header Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: "linear-gradient(90deg, #c89a4b, #ecd599, #c89a4b)",
        }}
      />

      <div style={{ textAlign: "center", maxWidth: 780, margin: "0 auto 36px" }}>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(26px, 3.8vw, 38px)",
            color: "#fff",
            margin: "0 0 12px",
            letterSpacing: "-0.01em",
          }}
        >
          {isMr ? "तुमची हापूस पेटी निवडा" : "Choose your Hapus peti"}
        </h2>
        <p style={{ color: "rgba(255,255,255,0.78)", fontSize: 15, margin: 0, lineHeight: 1.6 }}>
          {isMr
            ? "नारिंग्रेच्या बागेतून थेट तुमच्याकडे. आंब्यांची संख्या, वजन आणि किंमत पाहून पेटी निवडा."
            : "Direct from our Naringre orchard. Compare the mango count, weight and price to choose your box."}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 20 }}>
        {packs.map((opt) => {
          const isSelected = selected.id === opt.id;
          return (
            <div
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedId(opt.id);
                }
              }}
              key={opt.id}
              onClick={() => setSelectedId(opt.id)}
              style={{
                borderRadius: 18,
                padding: "24px 20px",
                background: isSelected ? "rgba(200, 154, 75, 0.14)" : "rgba(255,255,255,0.04)",
                border: isSelected ? "2px solid #ecd599" : "1px solid rgba(255,255,255,0.12)",
                cursor: "pointer",
                position: "relative",
                transition: "all 0.25s ease",
                transform: isSelected ? "translateY(-4px)" : "none",
                boxShadow: isSelected ? "0 12px 30px rgba(200,154,75,0.25)" : "none",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {opt.popular && (
                <div
                  style={{
                    position: "absolute",
                    top: -12,
                    right: 18,
                    background: "linear-gradient(135deg, #c89a4b, #e0b25e)",
                    color: "#102118",
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 12px",
                    borderRadius: 99,
                    letterSpacing: "0.04em",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                  }}
                >
                  ★ {isMr ? "सर्वाधिक पसंती" : "Most popular"}
                </div>
              )}

              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      border: isSelected ? "2px solid #ecd599" : "1.5px solid rgba(255,255,255,0.3)",
                      background: isSelected ? "#ecd599" : "transparent",
                      color: isSelected ? "#102118" : "transparent",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    ✓
                  </div>
                  <span style={{ fontSize: 12, color: "#ecd599", fontWeight: 700 }}>
                    {isMr ? opt.boxTypeMr : opt.boxTypeEn}
                  </span>
                </div>

                <h3 style={{ fontSize: 19, margin: "0 0 6px", color: "#fff", fontWeight: 700 }}>
                  {isMr ? opt.nameMr : opt.nameEn}
                </h3>
                <p style={{ margin: "0 0 16px", fontSize: 13, color: "rgba(255,255,255,0.65)" }}>
                  {isMr ? `अंदाजे वजन: ${opt.weight}` : `Approx Weight: ${opt.weight}`} · {opt.grade}
                </p>

                <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: "#ecd599", fontFamily: "'Playfair Display', serif" }}>
                    ₹{opt.price.toLocaleString("en-IN")}
                  </span>
                  {opt.originalPrice > opt.price && <span style={{ fontSize: 15, textDecoration: "line-through", color: "rgba(255,255,255,0.4)" }}>
                    ₹{opt.originalPrice.toLocaleString("en-IN")}
                  </span>}
                  {opt.originalPrice > opt.price && (
                    <span style={{ fontSize: 12, color: "#4ade80", fontWeight: 700 }}>
                      {isMr ? `(₹${opt.originalPrice - opt.price} सूट)` : `(Save ₹${opt.originalPrice - opt.price})`}
                    </span>
                  )}
                </div>


              </div>

              <div style={{ paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                <span style={{ fontSize: 12, color: isSelected ? "#ecd599" : "rgba(255,255,255,0.5)", fontWeight: 600 }}>
                  {isSelected
                    ? (isMr ? "✓ सध्या निवडलेली पेटी" : "✓ Currently Selected")
                    : (isMr ? "निवडण्यासाठी क्लिक करा" : "Click to Select")}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className={delivery ? "packing-checkout" : undefined}>
      {/* Action Bar */}
      <div
        style={{
          marginTop: delivery ? 0 : 32,
          padding: "clamp(14px, 2vw, 24px)",
          background: "rgba(0,0,0,0.35)",
          borderRadius: 18,
          border: "1px solid rgba(200, 154, 75, 0.25)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
            {isMr ? "निवडलेली पेटी:" : "Selected Peti:"}
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
            {isMr ? selected.nameMr : selected.nameEn} —{" "}
            <span style={{ color: "#ecd599" }}>₹{selected.price.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 24px",
              borderRadius: 99,
              background: added ? "#15803d" : "#214638",
              color: "#fff",
              border: "1.5px solid rgba(255,255,255,0.2)",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <ShoppingBag size={16} />
            <span>{added ? (isMr ? "✓ कार्टमध्ये जोडले!" : "✓ Added to Cart!") : (isMr ? "कार्टमध्ये जोडा" : "Add to Cart")}</span>
          </button>

          {/* 1-Click WhatsApp Quick Order */}
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 24px",
              borderRadius: 99,
              background: "linear-gradient(135deg, #1c9b58, #147341)",
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 4px 18px rgba(28, 155, 88, 0.35)",
              transition: "all 0.2s",
            }}
          >
            <span>💬</span>
            <span>{isMr ? "१-क्लिक व्हॉट्सॲप ऑर्डर" : "1-Click WhatsApp Order"}</span>
          </a>
        </div>
      </div>
      {delivery}
      </div>
    </div>
  );
}
