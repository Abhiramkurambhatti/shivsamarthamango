"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useStore } from "@/components/StoreProvider";
import { translations, Language } from "@/lib/translations";
import { ArrowRight } from "lucide-react";

import styles from "./AlphonsoFeature.module.css";

// The full 3D mango model with splash is active from frame 95 to 240
const START_FRAME = 95;
const END_FRAME = 240;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 146 frames
const HERO_POSTER_FRAME = START_FRAME; // Gorgeous centerpiece 3D mango fruit with splash
const FRAME_PATH = (n: number) => `/images/mango/${n}.webp`;

export default function Hero3DScrollytelling() {
  const s = useStore();
  const lang = (s.lang === "mr" ? "mr" : "en") as Language;
  const t = translations[lang];

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nearby, setNearby] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [still, setStill] = useState(true);
  // Indexed by relative frame offset 0 .. (TOTAL_FRAMES - 1)
  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const currentFrameRef = useRef(HEROFRAME_OFFSET(HERO_POSTER_FRAME));
  const rafRef = useRef<number | null>(null);

  function HEROFRAME_OFFSET(frameNum: number) {
    return Math.max(0, Math.min(TOTAL_FRAMES - 1, frameNum - START_FRAME));
  }

  // useScroll on the track
  const { scrollYProgress: sceneProgress } = useScroll({
    target: scrollContainerRef,
    offset: ["start start", "end end"],
  });

  const scrollYProgress = useTransform(sceneProgress, [0, 0.12, 0.96, 1], [0, 0, 1, 1]);

  // Render a specific frame with mobile-optimized portrait & desktop landscape centering
  const renderFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      // Find nearest loaded frame within search window
      for (let offset = 1; offset < 35; offset++) {
        const prev = imagesRef.current[frameIndex - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = imagesRef.current[frameIndex + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const isPortrait = ch > cw;
    let scale = Math.max(cw / iw, ch / ih);
    let targetCenterX = iw * 0.5;
    let targetCenterY = ih * 0.5;

    if (isPortrait) {
      // On mobile portrait screens, center directly on the 3D mango fruit (natural x ≈ 840px, y ≈ 520px)
      // and scale so the entire fruit and splash fit unobstructed
      scale = Math.max(cw / (iw * 0.68), ch / (ih * 1.08));
      targetCenterX = iw * 0.44;
      targetCenterY = ih * 0.48;
    }

    const dw = iw * scale;
    const dh = ih * scale;
    const dx = isPortrait ? cw / 2 - targetCenterX * scale : (cw - dw) / 2;
    const dy = isPortrait ? ch / 2 - targetCenterY * scale : (ch - dh) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, dx, dy, dw, dh);
  }, []);

  // Resize canvas for crisp Retina / high DPI displays
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5); // Cap at 2.5 for mobile GPU performance
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    renderFrame(currentFrameRef.current);
  }, [renderFrame]);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(preference.matches);
    update();
    preference.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { rootMargin: "300px" });
    observer.observe(scrollContainerRef.current);
    return () => { observer.disconnect(); preference.removeEventListener("change", update); };
  }, []);

  useEffect(() => scrollYProgress.on("change", value => {
    setChapter(value < .34 ? 0 : value < .63 ? 1 : value < .84 ? 2 : 3);
  }), [scrollYProgress]);

  // Load around the playhead so the opening poster and shopping links get network priority.
  useEffect(() => {
    if (!nearby || still) return;
    const images = imagesRef.current;
    const pending = new Map<number, HTMLImageElement>();
    const failed = new Set<number>();
    let target = currentFrameRef.current;
    let direction = 1;
    function loadNearby() {
      for (const step of [0, 1, -1, 2, 3, 4, 5]) {
        const index = target + step * direction;
        if (pending.size >= 4) break;
        if (index < 0 || index >= TOTAL_FRAMES || images[index] || pending.has(index) || failed.has(index)) continue;
        const image = new Image();
        pending.set(index, image);
        image.onload = () => {
          pending.delete(index);
          if (Math.abs(index - target) <= 16) {
            images[index] = image;
            renderFrame(target);
          }
          loadNearby();
        };
        image.onerror = () => { pending.delete(index); failed.add(index); loadNearby(); };
        image.src = FRAME_PATH(START_FRAME + index);
      }
    }
    const unsubscribe = scrollYProgress.on("change", progress => {
      const next = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.floor(progress * (TOTAL_FRAMES - 1))));
      if (target !== next) direction = Math.sign(next - target);
      target = next;
      images.forEach((_, index) => { if (Math.abs(index - target) > 16) images[index] = null; });
      loadNearby();
    });
    renderFrame(target);
    loadNearby();
    return () => {
      unsubscribe();
      for (const image of pending.values()) image.onload = image.onerror = null;
    };
  }, [scrollYProgress, renderFrame, nearby, still]);

  // Window resize handler
  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [resizeCanvas]);

  // Connect scrollProgress to RAF frame rendering
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (latest) => {
      const target = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.floor(latest * (TOTAL_FRAMES - 1)))
      );
      if (target === currentFrameRef.current) return;
      currentFrameRef.current = target;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        renderFrame(target);
      });
    });

    return () => {
      unsub();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [scrollYProgress, renderFrame]);

  const inset = useTransform(scrollYProgress, [0, .42], ["inset(6% 5% round 18px)", "inset(0% 0% round 0px)"]);
  const plateOpacity = useTransform(scrollYProgress, [.77, .88], [0, 1]);
  const plateScale = useTransform(scrollYProgress, [.77, 1], [1.085, 1.025]);
  const plateTilt = useTransform(scrollYProgress, [.77, 1], [2, 0]);
  const story = t.hero3D;
  const chapters = [
    [story.s1Title, story.s1Sub], [story.s2Title, story.s2Sub],
    [story.s3Title, story.s3Sub], [story.s4Title, story.s4Sub],
  ];
  const active = still ? 0 : chapter;

  return (
    <section id="alphonso-story" aria-labelledby="alphonso-title" ref={scrollContainerRef} className={styles.track}>
      <div className={styles.stage}>
        <motion.div className={styles.picture} style={{ clipPath: inset }}>
          <img loading="lazy" src={FRAME_PATH(HERO_POSTER_FRAME)} alt="" />
          <canvas ref={canvasRef} aria-hidden="true" />
          <motion.img
            className={styles.plate}
            src="/images/mango-table-1800.jpg"
            srcSet="/images/mango-table-800.jpg 800w, /images/mango-table-1800.jpg 1800w"
            sizes="100vw"
            loading="lazy"
            decoding="async"
            alt={lang === "mr" ? "ताटात मांडलेले आंबे आणि सोनेरी आंब्याच्या फोडी" : "Whole mangoes and golden cut cheeks on a steel plate"}
            style={{ opacity: plateOpacity, scale: plateScale, rotateX: plateTilt, transformPerspective: 1100 }}
          />
        </motion.div>
        <div className={styles.caption}>
          <p className={styles.label}>{lang === "mr" ? "देवगड हापूस" : "The Devgad Alphonso"}</p>
          <div key={active} className={styles.words}>
            <h2 id="alphonso-title">{chapters[active][0]}</h2>
            <p>{chapters[active][1]}</p>
          </div>
          <a href="#build-your-peti">{lang === "mr" ? "तुमची पेटी निवडा" : "Build your peti"} <ArrowRight size={17}/></a>
        </div>
      </div>
    </section>
  );
}
