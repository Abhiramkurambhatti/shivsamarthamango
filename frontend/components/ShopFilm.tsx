"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import styles from "./ShopFilm.module.css";

export default function ShopFilm({ mr }: { mr: boolean }) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const track = section.current!;
    const canvas = frame.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sheets = new Map<number, HTMLImageElement>();
    let active = false, tick = 0, target = 0;
    function load(sheet: number) {
      if (sheet < 0 || sheet >= 20 || sheets.has(sheet)) return;
      const image = new Image();
      sheets.set(sheet, image);
      image.onload = schedule;
      image.src = `/media/shop-turn/turn-${sheet}.webp`;
    }
    function draw() {
      tick = 0;
      if (!active || track.dataset.still === "true") return;
      const top = parseFloat(getComputedStyle(track.firstElementChild!).top) || 0;
      const progress = Math.max(0, Math.min(1, (top - track.getBoundingClientRect().top) / Math.max(1, track.clientHeight - track.firstElementChild!.clientHeight)));
      // Hold the opening pose briefly before the turn begins.
      const playback = Math.min(1, Math.max(0, (progress - 0.07) / 0.9));
      const next = Math.round(playback * 159);
      const direction = next >= target ? 1 : -1;
      target = next;
      const sheet = Math.floor(next / 8);
      for (const [index, image] of sheets) if (Math.abs(index - sheet) > 1) { image.onload = null; sheets.delete(index); }
      load(sheet);
      load(sheet + direction);
      const image = sheets.get(sheet);
      if (image?.complete && image.naturalWidth) {
        context!.drawImage(image, next % 4 * 1024, Math.floor(next % 8 / 4) * 576, 1024, 576, 0, 0, 1024, 576);
      }
      track.style.setProperty("--journey", String(progress));
    }
    function schedule() { if (active && !tick) tick = requestAnimationFrame(draw); }
    function preference() {
      const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
      track.dataset.still = String(motion.matches || !!connection?.saveData);
      schedule();
    }
    preference();
    const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; schedule(); });
    observer.observe(track);
    motion.addEventListener("change", preference);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect(); cancelAnimationFrame(tick);
      for (const image of sheets.values()) image.onload = null;
      motion.removeEventListener("change", preference);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <section ref={section} className={styles.track} aria-labelledby="shop-title">
    <div className={styles.stage}>
      <div className={styles.copy}>
        <p className={styles.origin}>{mr ? "शेवाळे ॲग्रो फार्म · नारिंग्रे" : "Shewale Agro Farm · Naringre"}</p>
        <h1 id="shop-title">{mr ? "देवगडचे" : "Mangoes"}<em>{mr ? "आंबे" : "of Devgad"}</em></h1>
        <p>{mr ? "बागेतले वाण पाहा आणि तुमची आंब्याची पेटी निवडा." : "Explore the orchard’s varieties and choose your mango pack."}</p>
        <a href="#harvest-list">{mr ? "आंबे निवडा" : "Shop the harvest"} <ArrowUpRight size={18}/></a>
      </div>
      <div className={styles.fruit} role="img" aria-label={mr ? "फिरणारा आंबा आणि ताटातील आंब्याच्या फोडी" : "A mango turns, opens and falls in golden cubes onto a plate"}>
        <img src="/media/shop-turn/poster.webp" alt="" width="1024" height="576" fetchPriority="high"/>
        <canvas ref={frame} width="1024" height="576" aria-hidden="true"/>
      </div>
      <div className={styles.progress}><ArrowDown size={15}/>{mr ? "पाहण्यासाठी स्क्रोल करा" : "Scroll to turn the mango"}<i /></div>
    </div>
  </section>;
}
