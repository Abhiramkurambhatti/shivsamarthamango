"use client";

import { ShoppingBag, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import type { Product } from "@/lib/products";
import styles from "./kaju.module.css";

const branch = "/images/kaju/branch.webp";
const pack = (p: Product) => Math.round(Number(p.weight_kg) * 1000) + " g";

function Photo({ src, alt, priority = false }: {src: string; alt: string; priority?: boolean}) {
  return <Image src={src} alt={alt} priority={priority} width={960} height={src.endsWith("/orchard.webp") ? 1280 : 640}
    unoptimized={!src.startsWith("/images/")} sizes="(max-width: 760px) 100vw, (max-width: 1200px) 55vw, 740px" />;
}

export function FarmCollections() {
  const mr = useStore().lang === "mr";
  return <section className={styles.wrap}>
    <h2>{mr ? "आमच्या बागेतून" : "More goodness from our farms"}</h2>
    <div className={styles.grid}>
      {[
        ["/shop", "/images/devgad-hapus.jpg", mr ? "देवगड हापूस" : "Alphonso mangoes", mr ? "आवडीचा वाण आणि पेटी निवडा." : "Choose a variety and build your peti."],
        ["/kaju", branch, mr ? "कोकणचा काजू" : "Premium Kaju", mr ? "काजूच्या फळापासून गरापर्यंत." : "Discover the cashew, from apple to kernel."],
      ].map(([href, src, title, body]) => <Link href={href} key={href} className={styles.tile}>
        <Photo src={src} alt={title}/><h3>{title}</h3><p>{body}</p><strong>{mr ? "संग्रह पाहा" : "Explore collection"} ↗</strong>
      </Link>)}
    </div>
  </section>;
}

function PackGallery({ mr }: { mr: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  function toggle() {
    const el = track.current;
    if (el) el.scrollTo({ left: index ? 0 : el.clientWidth });
  }
  return <div className={styles.preview}>
    <div ref={track} className={styles.track}
      onScroll={({ currentTarget: el }) => setIndex(Math.round(el.scrollLeft / el.clientWidth))}>
      <Photo src="/images/kaju/pack-0.webp" alt={mr ? "कोकण काजूचे पॅकेट" : "Konkan Kaju pouch with whole cashews"} priority/>
      <Photo src="/images/kaju/pack-1.webp" alt={mr ? "बागेत काजूगर आणि पॅकेट" : "Kaju pouch beside a bowl of cashews in the orchard"}/>
    </div>
    <button type="button" onClick={toggle} aria-label={mr ? "मागील चित्र" : "Previous image"}>‹</button>
    <button type="button" onClick={toggle} aria-label={mr ? "पुढील चित्र" : "Next image"}>›</button>
    <span aria-live="polite">{mr ? "प्रातिनिधिक पॅक" : "Packaging preview"} · {index + 1}/2</span>
  </div>;
}

export function KajuProduct({ packs, detail = false }: {packs: Product[]; detail?: boolean}) {
  const store = useStore();
  const mr = store.lang === "mr";
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState("");
  const [selected, select] = useState(packs.find(p => p.stock_quantity > 0)?.id);
  const p = detail ? packs[0] : packs.find(item => item.id === selected) || packs[0];
  const name = mr && p.name_mr || p.name;
  const count = store.cart.find(i => i.id === p.id && i.unit === "pack")?.qty || 0;
  const remaining = Math.max(0, p.stock_quantity - count);
  const amount = Math.min(quantity, remaining);
  const Heading = detail ? "h1" : "h2";
  const card = <article className={styles.product}>
    <div>
      {(photo || p.image_url || branch) === branch ? (
        <PackGallery mr={mr}/>
      ) : <Photo src={photo || p.image_url} alt={name} priority/>}
      {detail && p.images && p.images.length > 1 && <div className={styles.thumbs}>
        {p.images.map((src, i) => <button key={src} onClick={() => setPhoto(src)} aria-label={name + " " + (i + 1)}>
          <Photo src={src} alt=""/>
        </button>)}
      </div>}
    </div>
    <div className={styles.panel}>
      <small>{mr ? "शिवसमर्थ · काजूगर" : "Shiv Samarth · Cashew kernels"}</small>
      <Heading>{name}</Heading>
      <p>{mr && p.description_mr || p.description}</p>
      <div className={styles.price}>
        <strong>₹{Number(p.price).toLocaleString("en-IN")}</strong>
        {Number(p.compare_at_price) > Number(p.price) && <del>₹{p.compare_at_price}</del>}
        <span>{p.stock_quantity ? (mr ? "उपलब्ध" : "In stock") : (mr ? "साठा संपला" : "Sold out")}</span>
      </div>
      <div className={styles.options}>
        <b>{mr ? "पॅकचे वजन" : "Pack size"}</b>
        <div className={styles.actions}>
        {packs.map(item => detail
          ? <Link key={item.id} aria-current={item.id === p.id ? "page" : undefined} href={"/product/"+item.slug}>{pack(item)}</Link>
          : <button key={item.id} aria-pressed={item.id === p.id} onClick={() => { select(item.id); setQuantity(1); }}>{pack(item)}</button>)}
      </div>
      </div>
      <div className={styles.purchase}>
        {remaining > 0 && <div className={styles.quantity}>
          <button aria-label={mr ? "संख्या कमी करा" : "Decrease quantity"} disabled={amount <= 1} onClick={() => setQuantity(amount - 1)}>−</button>
          <output>{amount}</output>
          <button aria-label={mr ? "संख्या वाढवा" : "Increase quantity"} disabled={amount >= remaining} onClick={() => setQuantity(amount + 1)}>+</button>
        </div>}
        <button className="btn primary" disabled={!remaining} onClick={() => {
          store.add(p, "pack", Number(p.price), pack(p), amount);
          setQuantity(1);
        }}>
          <ShoppingBag size={18} aria-hidden="true"/>
          {remaining ? (mr ? "कार्टमध्ये जोडा" : "Add to cart") : count ? (mr ? "कार्टमध्ये आहे" : "All in cart") : (mr ? "साठा संपला" : "Sold out")}
          {amount > 0 && <span>· ₹{(amount * Number(p.price)).toLocaleString("en-IN")}</span>}
        </button>
      </div>
      <div className={styles.links} aria-live="polite">
        {!detail && <Link href={"/product/"+p.slug}>{mr ? "तपशील" : "View product"} ↗</Link>}
        {count > 0 && <Link href="/cart">{mr ? "कार्ट" : "View cart"} ({count}) →</Link>}
      </div>
    </div>
  </article>;
  return detail ? <main className={styles.wrap}>
    <nav><Link href="/">{mr ? "मुख्यपृष्ठ" : "Home"}</Link> / <Link href="/kaju">{mr ? "काजू" : "Kaju"}</Link> / {name} · {pack(p)}</nav>
    {card}
  </main> : card;
}

export function KajuCollection({ products }: {products: Product[]}) {
  const mr = useStore().lang === "mr";
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const key = p.name.trim().toLowerCase();
    const group = groups.get(key) || [];
    group.push(p);
    groups.set(key, group);
  }
  return <main className={styles.wrap}>
    <section className={styles.collection} id="collection">
      <header className={styles.intro}>
        <h1>{mr ? "काजू संग्रह" : "Shop Kaju"}</h1>
        <a href="#orchard">{mr ? "बाग पाहा" : "From the orchard"} ↓</a>
      </header>
      {Array.from(groups, ([key,packs]) => <KajuProduct key={key} packs={packs.sort((a,b)=>Number(a.weight_kg)-Number(b.weight_kg))}/>)}
      {!products.length && <p>{mr ? "काजूचे पॅक व दर जाणून घेण्यासाठी " : "For current pack sizes and prices, "}<Link href="/contact"><u>{mr ? "आमच्याशी संपर्क करा" : "contact the farm"}</u> ↗</Link></p>}
    </section>
    <section className={styles.split} id="orchard">
      <Photo src="/images/kaju/orchard.webp" alt="Cashew apples with kidney-shaped nuts growing below them"/>
      <div><small>{mr ? "काजूची बाग" : "From the cashew orchard"}</small>
        <h2>{mr ? "एका बोंडाखाली एक काजू" : "Nature’s harvest, straight from the orchard"}</h2>
        <p>{mr ? "कोकणात काजूच्या झाडावर हिरवी आणि पिवळी बोंडे दिसतात. बोंडाच्या टोकाला लटकणाऱ्या बीच्या कवचात काजूगर असतो." : "Look beneath the yellow cashew apple and the smaller green fruit on this branch. Each carries a single curved nut. Inside its tough shell sits the ivory kernel we call kaju."}</p>
        <Link href="/shop">{mr ? "आंबेही खरेदी करा" : "Shop mangoes too"} <ArrowRight size={16}/></Link>
      </div>
    </section>
    <section className={styles.end}><h2>{mr ? "कोकणची चव घरी आणा" : "Bring home the goodness of Konkan"}</h2>
      <p>{mr ? "काजूचा संग्रह पाहा आणि तुमचा पॅक निवडा." : "Add cashews and mangoes to one cart and track them together."}</p>
      <a className="btn primary" href="#collection">{mr ? "काजू खरेदी करा" : "Shop Kaju"} →</a>
    </section>
  </main>;
}
