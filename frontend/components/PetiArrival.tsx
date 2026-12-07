"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./PetiArrival.module.css";

export default function PetiArrival({ mr }: { mr: boolean }) {
  const scene = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  // Hold the lid shut for the first quarter, then ease both ends of the hinge travel.
  const opening = useTransform(scrollYProgress, progress => {
    const t = Math.min(1, Math.max(0, (progress - 0.24) / 0.72));
    return t * t * (3 - 2 * t);
  });
  const angle = useTransform(opening, [0, 1], [0, -112]);
  const shade = useTransform(opening, [0, 1], [0.76, 0]);
  const shadowEdge = useTransform(opening, [0, 1], ["inset(0% 0 0)", "inset(100% 0 0)"]);
  const tableHeight = useTransform(scrollYProgress, [.66, 1], ["0%", "21%"]);
  const tilt = useTransform(scrollYProgress, [0, 1], [15, 4]);

  return (
    <section ref={scene} id="the-hapus" className={styles.scene}>
      <div className={styles.stage}>
        <motion.div aria-hidden="true" className={styles.surface} style={{ height: tableHeight }} />
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.origin}>{mr ? "शेवाळे ॲग्रो फार्म · नारिंग्रे" : "Shewale Agro Farm · Naringre"}</p>
            <h2>{mr ? "देवगडची" : "A peti from"} <em>{mr ? "आंबापेटी" : "Devgad."}</em></h2>
            <p className={styles.lead}>{mr ? "नारिंग्रेच्या किनारी बागेतून, पारंपरिक आडीत पिकलेले आंबे थेट तुमच्या दारात." : "From our coastal orchard in Naringre, straw-ripened mangoes packed for your doorstep."}</p>
            <div className={styles.links}>
              <Link className={styles.shop} href="/shop">{mr ? "आंबे खरेदी करा" : "Shop mangoes"} <ArrowRight size={17}/></Link>
              <a href="#build-your-peti">{mr ? "पेटी निवडा" : "Choose a peti"} <ArrowDownRight size={16}/></a>
            </div>
          </div>
          <div className={styles.display} role="img" aria-label={mr ? "शिवसमर्थची पेटी उघडल्यावर दिसणारे आंबे" : "The Shiv Samarth peti opens to reveal mangoes nestled in straw"}>
            <motion.div className={styles.box} style={{ rotateX: tilt, rotateZ: -6 }}>
              <div className={styles.tray}>
                <Image src="/images/crate-straw.jpg" alt="" fill sizes="(max-width: 700px) 76vw, 43vw" className={styles.harvest} />
                <motion.div className={styles.shade} style={{ opacity: shade, clipPath: shadowEdge }}/>
              </div>
              <motion.div className={styles.lid} style={{ rotateX: angle }}>
                <div className={styles.front}><img src="/images/brand-intro/shiv-samarth.svg" alt=""/></div>
                <div className={styles.inside}/>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
