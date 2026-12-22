"use client";
import Link from "next/link";
import { VisitFeature } from "@/components/VisitFeature";
import { useStore } from "@/components/StoreProvider";
import { Gallery } from "../gallery/Gallery";
import styles from "@/components/VisitFeature.module.css";

export default function Visit() {
  const mr = useStore().lang === "mr";
  return <main>
    <VisitFeature detail />
    <article className={styles.story}>
      <h2>{mr ? "भेटीबद्दल" : "About the visit"}</h2>
      <p>{mr ? "भेटीच्या सुरुवातीला आम्ही श्री. चौहान यांना शिवसमर्थ देवगड हापूसची पेटी दिली. त्यानंतर एकत्र बसून पेटी उघडली. या तीन छायाचित्रांत भेटीचे ते क्षण पाहता येतात." : "Our family presented Shri Chouhan with a box of Shiv Samarth Devgad Hapus. We then sat down together and opened the box. The three photographs below follow the visit from the presentation to that quieter moment around the table."}</p>
      <h2>{mr ? "आमच्या हापूसचे कौतुक" : "The minister’s appreciation"}</h2>
      <p>{mr ? "श्री. चौहान यांनी आमच्या हापूसच्या सुगंधाचे आणि गोडीचे कौतुक केले. झाडावरून योग्य वेळी आंबा उतरवण्यापासून ते गवताच्या आढीत पिकवण्यापर्यंत बागेत काम करणाऱ्या प्रत्येकासाठी ही आठवण खास आहे." : "Our family remembers Shri Chouhan’s appreciation of the aroma and sweetness of the mangoes. For the people who pick the fruit and lay it in straw to ripen, that is the part of the visit we are proudest to share."}</p>
    </article>
    <Gallery special />
    <section className={styles.story}>
      <h2>{mr ? "शेवाळे आंबेवाले" : "About Shewale’s Ambewale"}</h2>
      <p>{mr ? "देवगड तालुक्यातील नारिंग्रे येथे आमची २० एकर बाग आहे. कोकणातील पारंपरिक पद्धतीने आंबे पिकवून आम्ही प्रत्येक पेटीसाठी फळे काळजीपूर्वक निवडतो. तुमच्या घरीही बागेतील हापूसचा तोच सुगंध दरवळावा, ही आमची इच्छा." : "We grow Alphonso mangoes on our family’s 20-acre orchard in Naringre, Devgad. We follow the Konkan tradition of ripening mangoes in straw and select the fruit for each box by hand. We want you to recognise the scent of Hapus as soon as you open your peti."}</p>
      <Link className="btn gold" href="/shop">{mr ? "आंबे खरेदी करा" : "Explore our mango collection"} →</Link>
    </section>
  </main>;
}
