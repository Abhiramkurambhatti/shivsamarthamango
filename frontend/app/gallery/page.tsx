"use client";
import { seasonPhotos, photoSources, SeasonFilm } from "@/components/SeasonMedia";

import { WhatsAppFloat } from "@/components/SiteChrome";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { translations } from "@/lib/translations";
import { visits } from "./visits";
import archive from "./photos.json";
import styles from "./gallery.module.css";

const categories = [
  ["all", "All photographs", "सर्व छायाचित्रे"],
  ["orchard", "Orchard", "बाग"],
  ["harvest", "Harvest", "तोडणी"],
  ["coast", "Coast", "किनारा"],
  ["people", "Dignitaries & guests", "मान्यवर आणि पाहुणे"],
];
const library = [...seasonPhotos, ...archive];
type Photo = typeof library[number];
const byId = new Map(library.map(photo => [photo.id, photo]));
const collections = visits.map(visit => ({
  ...visit,
  items: visit.ids.map(id => byId.get(id)!),
}));
const photos = categories.slice(1).flatMap(([key]) =>
  key === "people" ? collections.flatMap(visit => visit.items) : library.filter(photo => photo.category === key)
);

function Photograph({ photo, mr, sizes, eager = false }: { photo: Photo; mr: boolean; sizes: string; eager?: boolean }) {
  return <img {...photoSources(photo)}
    sizes={sizes} width={photo.width} height={photo.height} alt={mr ? photo.mr : photo.en}
    loading={eager ? "eager" : "lazy"} decoding="async" onLoad={event => { event.currentTarget.dataset.loaded = "true"; }} />;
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

  function tile(photo: Photo) {
    return <figure key={photo.id} style={{ flexGrow: photo.width / photo.height }}>
      <button onClick={() => open(visible.indexOf(photo))} className={styles.tile}>
        <Photograph photo={photo} mr={mr} sizes="(max-width: 650px) 92vw, (max-width: 1200px) 46vw, 640px" />
        <span aria-hidden="true"><Expand size={16} /></span>
      </button>
      <figcaption>{mr ? photo.mr : photo.en}</figcaption>
    </figure>;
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
    <div className={styles.contact}><WhatsAppFloat /></div>
    {categories.slice(1).map(([key, en, marathi]) => {
      const group = visible.filter(photo => photo.category === key && (category !== "all" || photo !== featured));
      if (!group.length) return null;
      return <section key={key} id={key} className={styles.collection}>
        <h2>{key === "people"
          ? (mr ? "मान्यवर आणि पाहुण्यांसोबत शिवसमर्थ हापूस" : "Sharing Shiv Samarth Hapus with dignitaries and guests")
          : (mr ? marathi : en)}</h2>
        {key === "people" ? <div className={styles.visits}>
          {collections.map(({ en, mr: title, items }, index) => (
            <article key={en} className={styles.visit} data-count={items.length}>
              <h3><span>{String(index + 1).padStart(2, "0")}</span>{mr ? title : en}</h3>
              <div className={styles.grid}>{items.map(tile)}</div>
            </article>
          ))}
        </div> : <div className={styles.grid}>{group.map(tile)}</div>}
      </section>;
    })}
    {(category === "all" || category === "harvest") && <SeasonFilm clip="exhibition" mr={mr} />}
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
