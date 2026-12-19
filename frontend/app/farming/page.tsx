"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { translations } from "@/lib/translations";
import { whatsappUrl } from "@/lib/config";
import styles from "./journey.module.css";

const stills = ["entry", "soil", "care", "tree"].map(name => `/media/farming/${name}.webp`);
const photos = [
  "/images/crate-straw.jpg", "/images/gallery-edited/season-4-1280.webp",
  "/images/gi-tag-mango.jpg", "/images/official-box.jpg",
];
const images = [...stills, ...photos];
const anchors = ["orchard", "soil", "nutrition", "canopy", "ripening", "harvest", "origin", "dispatch"];
const subjects = [
  ["The orchard", "आमराई"], ["Laterite", "कातळ"], ["Soil care", "जमिनीची निगा"], ["The canopy", "मोहोर व फळ"],
  ["Rice straw", "आडी"], ["Harvest", "तोडणी"], ["Provenance", "ओळख"], ["Dispatch", "पाठवणी"],
];

export default function FarmingPage() {
  const mr = useStore().lang === "mr";
  const text = (en: string, marathi: string) => mr ? marathi : en;
  const farm = translations[mr ? "mr" : "en"].farming;
  const track = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = track.current!, video = film.current!, media = stage.current!;
    let disposed = false;
    let revert: (() => void) | undefined;
    async function start() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      revert = () => mm.revert();
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 501px)", () => {
        if ((navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData) return;
        root.dataset.motion = "on";
        video.preload = "auto";
        video.src = `/media/farming/orchard-${innerWidth <= 760 ? 960 : 1280}.mp4`;
        const layers = Array.from(media.querySelectorAll<HTMLElement>("[data-photo]"));
        const chapters = Array.from(root.querySelectorAll<HTMLElement>("[data-chapter]"));
        let desired = 0;
        function seek() {
          if (!video.seeking && video.readyState >= 2 && Math.abs(video.currentTime - desired) > .035) video.currentTime = desired;
        }
        video.addEventListener("loadeddata", seek);
        video.addEventListener("seeked", seek);
        const timeline = gsap.timeline({scrollTrigger:{
          trigger:chapters[0], start:"top top+=64", endTrigger:chapters[7], end:"top top+=64",
          scrub:.28, invalidateOnRefresh:true,
        }});
        const camera = {time:0};
        timeline.to(camera,{time:9.94,duration:4,ease:"none",onUpdate:()=>{desired=camera.time;seek();}},0);
        layers.forEach((layer,i)=>{
          timeline.fromTo(layer,{opacity:0},{opacity:1,duration:.48,ease:"sine.inOut"},i+3.52);
          timeline.fromTo(layer,{scale:.95,rotationY:2},{scale:1,rotationY:0,duration:.72,ease:"sine.out"},i+3.28);
        });
        timeline.to({}, {duration:7},0);
        ScrollTrigger.refresh();
        return () => {
          delete root.dataset.motion;
          video.removeEventListener("loadeddata",seek);video.removeEventListener("seeked",seek);
          video.removeAttribute("src");video.load();
        };
      });
    }
    void start();
    return () => { disposed = true; revert?.(); };
  }, []);

  const titles = [
    text("Alphonso of the Konkan coast","कोकणच्या मातीतील अस्सल हापूस"),
    text("Laterite and the sea breeze","कातळ खनिजे व समुद्रकिनारा"),
    text("Feeding the soil","सेंद्रिय व नैसर्गिक खते"),
    text("Under the mango canopy","निसर्गाच्या सानिध्यात वाढणारा अस्सल हापूस"),
    text("The rice-straw bed","गवताच्या आडीत पारंपरिक पिकवण"),
    text("Picked at maturity","झाडावर पक्वता व तोडणी"),
    text("Devgad Alphonso · GI Tag No. 497","अस्सल देवगड हापूस – GI Tag No. 497"),
    text("From our orchard to your home","थेट आमच्या बागेतून तुमच्या घरापर्यंत"),
  ];
  const descriptions = [
    text("Discover the journey of authentic Devgad Alphonso mangoes. Follow the traditional farming practices of our family orchard in Naringre.","देवगड हापूसचा प्रवास अनुभवा. नारिंग्रे येथील आमच्या कौटुंबिक बागेत जपलेल्या पारंपरिक शेतीच्या पद्धती जाणून घ्या."),
    farm.f1Desc, farm.f2Desc,
    text("From blossom to growing fruit, the trees spend the season in Naringre’s coastal air. The grower follows the developing mangoes until they reach picking maturity.","मोहोरापासून फळधारणेपर्यंत नारिंग्रेच्या सागरी हवेत आंबा वाढतो. तोडणीची पक्वता येईपर्यंत बागायतदार फळांच्या वाढीवर लक्ष ठेवतात."),
    farm.f3Desc,
    text("The grower checks the fruit on the tree and picks mature mangoes gently with the stalk attached. The fruit finishes ripening after harvest.","झाडावरील फळाची पक्वता पाहून आंबा देठासह अलगद काढला जातो. तोडणीनंतर आडीत त्याची पिकवण पूर्ण होते."),
    text("Look for the origin marking on the fruit and its box. The farm identifies its Devgad Alphonso harvest with GI Tag No. 497.","फळावर आणि पेटीवर त्याच्या मूळ प्रदेशाची ओळख पाहा. आमच्या देवगड हापूसची ओळख GI Tag No. 497 अशी आहे."),
    text("At Shewale Agro Farm, mangoes are graded, cushioned with straw and packed in Naringre for direct dispatch.","शेवाळे ॲग्रो फार्ममध्ये आंब्यांची प्रतवारी करून पेंढ्यात सुरक्षित पॅकिंग केले जाते. पेटी नारिंग्रेच्या बागेतून थेट तुमच्याकडे पाठवली जाते."),
  ];
  const alt = [ ...Array<string>(4).fill(""), text("Mangoes resting in a straw-lined crate","पेंढ्यात ठेवलेले आंबे"),text("The grower sorting harvested mangoes","तोडलेल्या आंब्यांची प्रतवारी"),text("Origin sticker on a mango","आंब्यावरील ओळखचिन्ह"),text("Shiv Samarth Hapus mango box","शिवसमर्थ हापूसची पेटी") ];
  return <main ref={track} className={styles.journey}>
    <div ref={stage} className={styles.stage} aria-hidden="true">
      <video ref={film} poster={stills[0]} muted playsInline preload="none"/>
      {photos.map(src=><div key={src} data-photo className={styles.layer}><Image fill quality={88} src={src} sizes="(max-width:760px) 100vw, 58vw" alt=""/></div>)}
    </div>
    <div className={styles.chapters}>
      {titles.map((title,i)=><section key={anchors[i]} id={anchors[i]} data-chapter className={styles.chapter}>
        <figure className={styles.still}><Image fill quality={88} alt={alt[i]} src={images[i]} sizes="(max-width:760px) 100vw, 58vw" priority={i===0}/></figure>
        <div className={styles.copy}>
          <p className={styles.kicker}>{i===0 ? <><MapPin size={15}/> {text("Naringre · Devgad · Sindhudurg","नारिंग्रे · देवगड · सिंधुदुर्ग")}</> : <>{String(i+1).padStart(2,"0")} / 08 <span/> {subjects[i][mr?1:0]}</>}</p>
          {i===0 ? <h1>{title}</h1> : <h2>{title}</h2>}
          <p className={styles.body}>{descriptions[i]}</p>
          {i === 2 && <ul className={styles.fertilizers}>
            <li>{text("Lendikhat", "लेंडीखत")}</li>
            <li>{text("Limbolikhat", "लिंबोळीखत")}</li>
          </ul>}
          {i===0 && <a className={styles.enter} href="#soil"><ArrowDown size={18}/>{text("Explore the orchard","बागेचा प्रवास पाहा")}</a>}
          {i<4 && <small>{text("Orchard film · visual illustration","आमराईचे दृश्यचित्रण · प्रातिनिधिक")}</small>}
          {i===7 && <div className={styles.links}><Link href="/shop">{text("Shop mangoes","आंबे खरेदी करा")} <ArrowUpRight size={16}/></Link><Link href="/contact">{text("Contact us","संपर्क करा")}</Link><a target="_blank" rel="noreferrer" href={whatsappUrl(text("Hello, I’d like to ask about your orchard and Devgad mangoes.","नमस्कार! मला आपल्या बागेबद्दल व देवगड हापूसबद्दल माहिती हवी आहे."))}>WhatsApp</a></div>}
        </div>
      </section>)}
    </div>
  </main>;
}
