"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import styles from "./OrchardFilm.module.css";

export default function OrchardFilm({ extended = false }: { extended?: boolean }) {
  const track = useRef<HTMLElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const mr = useStore().lang === "mr";
  const clip = extended ? "float" : "hero";

  useEffect(() => {
    const section = track.current!;
    const canvas = surface.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const prefs = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & {deviceMemory?: number; connection?: {saveData?: boolean; effectiveType?: string}};
    const width = (innerWidth <= 760) ? 640 : extended ? 960 : 1184;
    const last = extended ? 149 : 67;
    const cache = new Map<number, HTMLImageElement>();
    const pending = new Map<number, HTMLImageElement>();
    const failed = new Set<number>();
    let near = false, target = 0, direction = 1, tick = 0;
    canvas.width = width;
    canvas.height = width * 9 / 16;
    function paint() {
      if (!near || cache.size === 0) return;
      const closest = [...cache.keys()].reduce((a,b) => Math.abs(a-target) <= Math.abs(b-target) ? a : b);
      ctx!.drawImage(cache.get(closest)!, 0, 0, canvas.width, canvas.height);
    }
    function fill() {
      if (!near || section.dataset.static === "true") return;
      for (const delta of [0,1,2,-1,3,-2,4]) {
        const n = target + delta * direction;
        if (pending.size >= 3) break;
        if (n < 0 || n > last || pending.has(n) || cache.has(n) || failed.has(n)) continue;
        const img = new Image();
        pending.set(n,img);
        img.onload = () => {
          pending.delete(n);
          if (Math.abs(n-target) <= 8) cache.set(n,img);
          paint(); fill();
        };
        img.onerror = () => {pending.delete(n); failed.add(n); fill();};
        img.src = `/media/hapus/${width}/${clip}-${String(n).padStart(3,"0")}.webp`;
      }
    }
    function update() {
      tick = 0;
      if (!near || section.dataset.static === "true") return;
      const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1,section.offsetHeight - section.firstElementChild!.clientHeight)));
      const playback = extended ? progress : Math.max(0, Math.min(1, (progress - 0.08) / 0.88));
      const next = Math.round(last * playback);
      if (next !== target) direction = Math.sign(next-target);
      target = next;
      for (const n of cache.keys()) if (Math.abs(n-target)>8) cache.delete(n);
      section.style.setProperty("--reveal", String(Math.max(0,(progress-.81)/.19)));
      section.style.setProperty("--travel", String(progress));
      paint(); fill();
    }
    function schedule() { if (near && !tick) tick=requestAnimationFrame(update); }
    function preference() {
      section.dataset.static = String(prefs.matches || !!device.connection?.saveData || /2g/.test(device.connection?.effectiveType || "") || (device.deviceMemory ?? 8)<=2);
      schedule();
    }
    preference();
    const observer = new IntersectionObserver(([entry]) => {near=entry.isIntersecting; schedule();});
    observer.observe(section);
    prefs.addEventListener("change", preference);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    return () => {
      near=false; observer.disconnect(); cancelAnimationFrame(tick);
      prefs.removeEventListener("change",preference); window.removeEventListener("scroll",schedule); window.removeEventListener("resize",schedule);
      for(const img of pending.values()) img.onload=img.onerror=null;
    };
  }, [clip,extended]);

  const title = mr ? "देवगडचा हापूस" : "Devgad Alphonso";
  return <section id={extended ? "alphonso-story" : "mango-opening"} ref={track} className={extended ? styles.track : `${styles.track} ${styles.opening}`}><div className={styles.stage}>
    <div className={styles.art} style={{ "--poster": `url(/media/hapus/640/${clip}-000.webp)` } as CSSProperties}><img src={`/media/hapus/640/${clip}-000.webp`} srcSet={extended ? undefined : "/media/hapus/640/hero-000.webp 640w, /media/hapus/1184/hero-000.webp 1184w"} sizes="(max-width: 700px) 100vw, 76vw" alt="" fetchPriority="high"/><canvas ref={surface} aria-hidden="true"/>
      {!extended && <h1 className={styles.frameTitle}>{title}</h1>}
    </div>
    <div className={styles.copy}>
      <div className={styles.titleRow}>
        <img className={styles.mark} src="/images/brand-intro/shiv-samarth.svg" alt={mr ? "शिवसमर्थ" : "Shiv Samarth"} />
        {extended && <h1>{title}</h1>}
      </div>
      <p>{mr?"शेवाळे ॲग्रो फार्म · नारिंग्रे":"Shewale Agro Farm · Naringre"}</p>
      <span>{mr?"आमच्या किनाऱ्यालगतच्या बागेतून, थेट तुमच्या ताटात.":"From our coastal orchard to your table."}</span>
      <Link href="/shop">{mr?"आंबे खरेदी करा":"Shop mangoes"} <ArrowRight size={18}/></Link>
      {extended && <Link href="/">{mr?"मुख्यपृष्ठ":"Back to the farm"}</Link>}
    </div>
  </div></section>;
}
