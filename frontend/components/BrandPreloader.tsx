"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "./StoreProvider";
import s from "./BrandPreloader.module.css";

const sessionKey = "shiv-brand-intro-v1";

export default function BrandPreloader() {
  const dialog = useRef<HTMLDialogElement>(null);
  const started = useRef(false);
  const [playing, setPlaying] = useState(false);
  const mr = useStore().lang === "mr";

  useEffect(() => {
    const root = document.documentElement;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (location.hash || preference.matches || root.dataset.brandIntro === "expired") return;
    try {
      if (!started.current && sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, "1");
    } catch { return; }
    started.current = true;
    const panel = dialog.current;
    if (!panel || typeof panel.showModal !== "function") return;
    panel.showModal();
    root.dataset.brandIntro = "playing";
    setPlaying(true);
    const finish = () => panel.close();
    const timeout = window.setTimeout(finish, 5500);
    preference.addEventListener("change", finish);
    return () => {
      window.clearTimeout(timeout);
      preference.removeEventListener("change", finish);
      panel.close();
      delete root.dataset.brandIntro;
    };
  }, []);

  function dismissed() {
    if (dialog.current?.open) return;
    delete document.documentElement.dataset.brandIntro;
    setPlaying(false);
  }

  return <dialog ref={dialog} className={s.panel} onClose={dismissed} aria-label={mr ? "शिवसमर्थ देवगड हापूस" : "Shiv Samarth Devgad Hapus"}>
    {playing && <motion.div className={s.scene} initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: 5, times: [0, .8, 1], ease: "easeInOut" }} onAnimationComplete={() => dialog.current?.close()}>
      <motion.div className={s.forest} initial={{ scale: 1.06, opacity: .2 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 4.5 }} />
      <div className={s.art} role="img" aria-label="॥ शिवसमर्थ ॥ देवगड हापूस">
        <motion.div className={s.icon} initial={{ scale: .84, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: .65, duration: 1.2 }}>
          <img src="/images/brand-intro/shiv-samarth.svg#fruit" alt="" />
          <motion.img src="/images/brand-intro/shiv-samarth.svg#leaf" alt="" initial={{ rotate: -4 }} animate={{ rotate: [ -4, 1, 0 ] }} transition={{ delay: .75, duration: 1.35 }} />
        </motion.div>
        <motion.img src="/images/brand-intro/shiv-samarth.svg#lettering" alt="" initial={{ y: 9, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.7, duration: 1.15 }} />
        <div className={s.glint}><motion.div className={s.sweep} initial={{ x: "-110%" }} animate={{ x: "110%" }} transition={{ delay: 3.45, duration: .9 }} /></div>
      </div>
    </motion.div>}
    <button className={s.skip} onClick={() => dialog.current?.close()}>{mr ? "प्रस्तावना वगळा" : "Skip intro"}</button>
  </dialog>;
}
