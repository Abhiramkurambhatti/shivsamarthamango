"use client";

import { Check, ShieldCheck, Sparkles, Award } from "lucide-react";
import { useStore } from "./StoreProvider";

export interface GuideEntry { id: number; title_en: string; title_mr: string; body_en: string; body_mr: string; image: string }

export default function MangoComparison({ guides }: { guides: GuideEntry[] }) {
  const s = useStore();
  const isMr = s.lang === "mr";

  const rows = [
    {
      featureMr: "भौगोलिक मूळ व माती (Terroir)",
      featureEn: "Geographic Origin & Terroir",
      devgadMr: "सिंधुदुर्ग देवगड नारिंग्रे (समुद्रकिनारा + लाल कातळ माती)",
      devgadEn: "Devgad Naringre (Coastal Arabian Sea + Red Laterite Katal Soil)",
      otherMr: "विविध भागांतील बागा",
      otherEn: "Orchards in different regions",
    },
    {
      featureMr: "पिकवण्याची पद्धत (Ripening)",
      featureEn: "Ripening Method",
      devgadMr: "१००% पारंपरिक भाताच्या गवताची आडी (कार्बाईडमुक्त)",
      devgadEn: "100% Traditional Rice Straw Bed (Zero Carbide)",
      otherMr: "पिकवण्याची पद्धत बागायतदारानुसार बदलते",
      otherEn: "Methods vary by grower",
    },
    {
      featureMr: "फळाची साल (Skin Thickness)",
      featureEn: "Skin Thickness",
      devgadMr: "अतिशय पातळ व रेशमी (बोटाने सहज सोलली जाते)",
      devgadEn: "Paper-thin, delicate skin (Peels smoothly like silk)",
      otherMr: "वाणानुसार पातळ किंवा जाड",
      otherEn: "Thin to thick, depending on variety",
    },
    {
      featureMr: "सुगंध व दरवळ (Natural Aroma)",
      featureEn: "Natural Fragrance",
      devgadMr: "पेटी उघडताच संपूर्ण खोली दरवळून सोडणारा नैसर्गिक सुगंध",
      devgadEn: "Pervasive intoxicating natural aroma fills the entire room",
      otherMr: "वाण आणि पिकलेपणानुसार बदलतो",
      otherEn: "Varies by variety and ripeness",
    },
    {
      featureMr: "गराची चव व पोत (Pulp & Texture)",
      featureEn: "Pulp Richness & Fiber",
      devgadMr: "केशरी सुवर्ण गर, १००% बिनधाग्यांचा, तोंडात विरघळणारा",
      devgadEn: "Golden saffron pulp, 100% fiber-free, melts on palate",
      otherMr: "वाणानुसार गोडी आणि तंतूंचे प्रमाण बदलते",
      otherEn: "Sweetness and fibre vary by variety",
    },
    {
      featureMr: "GI-Tag सत्यता प्रमाणपत्र",
      featureEn: "Government GI-Tag Seal",
      devgadMr: "✓ अधिकृत GI टॅग प्रमाणित (Devgad Alphonso Registered)",
      devgadEn: "✓ Certified GI-Tag Authenticity with orchard trace",
      otherMr: "प्रमाणपत्रासाठी पॅकवरील माहिती तपासा",
      otherEn: "Check the pack for certification",
    },
  ];

  return (
    <section id="hapus-guide" className="section" style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
      <div className="container">
        <div className="section-head-center">
          <div className="eyebrow">
            <Award size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
            {isMr ? "अस्सल पारख व सत्यता" : "Terroir & Authenticity Guide"}
          </div>
          <h2>{isMr ? "देवगड हापूसची वैशिष्ट्ये कोणती?" : "What makes Devgad Alphonso distinct?"}</h2>
          <p>
            {isMr
              ? "आंब्याचा उगम, पिकवण्याची पद्धत, सुगंध आणि गर यांची तुलना करा."
              : "Compare growing regions, ripening methods, aroma and texture."}
          </p>
        </div>

        {guides.map(entry => <figure key={entry.id} className="mango-guide">
          <img src={entry.image} loading="lazy" alt={isMr ? entry.title_mr : entry.title_en} />
          <figcaption><h3>{isMr ? entry.title_mr : entry.title_en}</h3>
            <p>{isMr ? entry.body_mr : entry.body_en}</p>
          </figcaption>
        </figure>)}
        <p className="comparison-hint">{isMr ? "सर्व प्रकार पाहण्यासाठी तक्ता आडवा सरकवा." : "Scroll sideways to compare all varieties."}</p>
        <div className="comparison-scroll" role="region" tabIndex={0} aria-label={isMr ? "आंब्यांची तुलना" : "Mango variety comparison"}>
          <table
            style={{
              width: "100%",
              minWidth: 580,
              borderCollapse: "separate",
              borderSpacing: 0,
              borderRadius: 18,
              overflow: "hidden",
              border: "1.5px solid var(--line)",
              background: "var(--bg)",
            }}
          >
            <thead>
              <tr style={{ background: "#172b20", color: "#f8f3ea" }}>
                <th style={{ padding: "18px 20px", textAlign: "left", fontSize: 14, fontWeight: 700, width: "28%" }}>
                  {isMr ? "तुलनेचे निकष" : "Comparison Criteria"}
                </th>
                <th
                  style={{
                    padding: "18px 20px",
                    textAlign: "left",
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#f3ce89",
                    background: "#214638",
                    width: "36%",
                    borderLeft: "2px solid var(--gold)",
                    borderRight: "2px solid var(--gold)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <ShieldCheck size={18} />
                    <span>॥ शिवसमर्थ ॥ देवगड हापूस</span>
                  </div>
                  <small style={{ fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.7)", display: "block", marginTop: 2 }}>
                    {isMr ? "नारिंग्रे समुद्रकिनारी २० एकर बाग" : "Naringre Coastal 20-Acre Orchard"}
                  </small>
                </th>
                <th style={{ padding: "18px 20px", textAlign: "left", fontSize: 13, fontWeight: 600, width: "36%" }}>
                  {isMr ? "इतर आंबे" : "Other Mangoes"}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderTop: "1px solid var(--line)",
                    background: idx % 2 === 0 ? "transparent" : "rgba(0,0,0,0.015)",
                  }}
                >
                  <td style={{ padding: "16px 20px", fontWeight: 700, fontSize: 13, color: "var(--green)" }}>
                    {isMr ? row.featureMr : row.featureEn}
                  </td>
                  <td
                    style={{
                      padding: "16px 20px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--text)",
                      background: "rgba(200, 154, 75, 0.08)",
                      borderLeft: "2px solid var(--gold)",
                      borderRight: "2px solid var(--gold)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                      <Check size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{isMr ? row.devgadMr : row.devgadEn}</span>
                    </div>
                  </td>
                  <td style={{ padding: "16px 20px", fontSize: 13, color: "var(--muted)" }}>
                    {isMr ? row.otherMr : row.otherEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
