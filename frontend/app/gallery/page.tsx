"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { translations } from "@/lib/translations";
import photos from "./photos.json";
import styles from "./gallery.module.css";

const categories = [
  ["all", "All photographs", "सर्व छायाचित्रे"],
  ["orchard", "Orchard", "बाग"],
  ["harvest", "Harvest", "तोडणी"],
  ["coast", "Coast", "किनारा"],
  ["people", "People & visits", "लोक आणि भेटी"],
];
type Photo = typeof photos[number];

function Photograph({ photo, mr, sizes, eager = false }: { photo: Photo; mr: boolean; sizes: string; eager?: boolean }) {
  const path = (width: number) => `/images/gallery-edited/${photo.id}-${width}.webp`;
  return <img src={path(photo.widths[0])}
    srcSet={photo.widths.map(width => `${path(width)} ${width}w`).join(", ")}
    sizes={sizes} width={photo.width} height={photo.height} alt={mr ? photo.mr : photo.en}
    loading={eager ? "eager" : "lazy"} decoding="async" />;
}

export default function GalleryPage() {
  const mr = useStore().lang === "mr";
  const t = translations[mr ? "mr" : "en"];
  const [category, setCategory] = useState("all");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = photos.filter(photo => category === "all" || category === photo.category);
  const featured = photos[0];
  const selected = active === null ? null : visible[active];

  function open(index: number) {
    setActive(index);
    dialog.current?.showModal();
  }
  function move(delta: number) {
    setActive(index => ((index ?? 0) + delta + visible.length) % visible.length);
  }

  return <main className={styles.page}>
    <header className={styles.intro}>
      <div>
        <div className="eyebrow">{t.gallery.eyebrow}</div>
        <h1>{t.gallery.title}</h1>
        <p>{t.gallery.lead}</p>
      </div>
      <button className={styles.cover} onClick={() => {
        setCategory("all");
        open(0);
      }}>
        <Photograph photo={featured} mr={mr} sizes="(max-width: 650px) 94vw, 56vw" eager />
        <span>{mr ? featured.mr : featured.en} <Expand size={17} /></span>
      </button>
    </header>
    <div className={styles.filters} role="group" aria-label={mr ? "छायाचित्रांचे विषय" : "Filter photographs"}>
      {categories.map(([key, en, marathi]) => <button key={key} aria-pressed={category === key}
        onClick={() => setCategory(key)}>{mr ? marathi : en}</button>)}
      <span className={styles.count} role="status">{visible.length} {mr ? "छायाचित्रे" : "photographs"}</span>
    </div>
    <div className={styles.grid}>
      {visible.map((photo, index) => category === "all" && photo === featured ? null :
        <figure key={photo.id}>
          <button onClick={() => open(index)} className={styles.tile}>
            <Photograph photo={photo} mr={mr} sizes="(max-width: 520px) 94vw, (max-width: 900px) 44vw, (max-width: 1400px) 30vw, 420px" />
            <span aria-hidden="true"><Expand size={16} /></span>
          </button>
          <figcaption>{mr ? photo.mr : photo.en}</figcaption>
        </figure>)}
    </div>
    <footer><Link className="btn gold" href="/shop">{t.hero.shopBtn} <ArrowRight size={16} /></Link></footer>
    <dialog ref={dialog} className={styles.viewer} aria-label={mr ? "छायाचित्र" : "Photograph viewer"}
      onClose={() => setActive(null)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      {selected && <>
        <button className={styles.close} onClick={() => dialog.current?.close()} aria-label={mr ? "बंद करा" : "Close photograph"}><X /></button>
        <Photograph key={selected.en} photo={selected} mr={mr} sizes="(max-width: 900px) 96vw, 1400px" eager />
        <div className={styles.toolbar}>
          <button aria-label={mr ? "मागील छायाचित्र" : "Previous photograph"} onClick={() => move(-1)}><ArrowLeft /></button>
          <span aria-live="polite">{mr ? selected.mr : selected.en}<small>{(active ?? 0) + 1} / {visible.length}</small></span>
          <button aria-label={mr ? "पुढील छायाचित्र" : "Next photograph"} onClick={() => move(1)}><ArrowRight /></button>
        </div>
      </>}
    </dialog>
  </main>;
}
