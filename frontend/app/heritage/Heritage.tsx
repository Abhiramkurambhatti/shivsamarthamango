"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, ArrowLeft } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { whatsappUrl } from "@/lib/config";
import { stories } from "./stories";
import credits from "./credits.json";
import s from "./heritage.module.css";

const captions: Record<string, string[]> = {
  coast: ["Chivla Beach, Malvan", "चिवला किनारा, मालवण"],
  forts: ["Vijaydurg Fort seen across the water", "समुद्राकडून दिसणारा विजयदुर्ग"],
  homes: ["The tiled roof and shaded veranda of Tilak’s birthplace, Ratnagiri", "रत्नागिरीतील टिळक जन्मस्थानाचे कौलारू छप्पर आणि ओसरी"],
  food: ["A fish thali served in Malvan", "मालवणमधील मासळीची थाळी"],
  folk: ["A Dashavatari play at a temple fair", "जत्रेतील दशावतारी नाट्यप्रयोग"],
  temples: ["Kunkeshwar temple, Devgad", "कुणकेश्वर मंदिर, देवगड"],
  fishing: ["Hauling a canoe ashore at Chivla Beach", "चिवला किनाऱ्यावर होडी ओढताना"],
  orchards: ["Among the mango trees in Naringre", "नारिंग्रेच्या आंब्यांच्या बागेत"],
};

const places = [
  {photo:"temples", name:["Kunkeshwar Temple & Beach","कुणकेश्वर मंदिर आणि किनारा"], note:["Around 14 km from Devgad town, the Shiva temple overlooks the Arabian Sea. Walk down to the beach for a view of the shrine against the shore.","देवगड शहरापासून सुमारे १४ किमीवर समुद्रालगत हे शिवमंदिर आहे. किनाऱ्यावरून मंदिर आणि समुद्राचे सुंदर दृश्य दिसते."], source:"https://maharashtratourism.gov.in/beach/kunkeshwar/"},
  {photo:"forts", name:["Vijaydurg Fort","विजयदुर्ग किल्ला"], note:["Follow the coast north to Vijaydurg, where the ramparts rise over the water. The sheltered creek helps explain why this was an important naval stronghold.","देवगडच्या उत्तरेला पाण्यावर उभी असलेली विजयदुर्गाची तटबंदी पाहायला मिळते. खाडीच्या आडोशाने या किल्ल्याला आरमारी महत्त्व लाभले."], source:"https://maharashtratourism.gov.in/fort/vijaydurg/"},
  {photo:"coast", name:["Chivla Beach, Malvan","चिवला किनारा, मालवण"], note:["For a longer outing south, walk Malvan’s fishing shore. Canoes drawn up on the sand give a glimpse of the town’s working waterfront.","दक्षिणेकडे मालवणला गेलात तर चिवला किनाऱ्यावर फेरफटका मारा. वाळूत ओढलेल्या होड्यांतून इथल्या मासेमारीची झलक दिसते."], source:"https://www.raahzo.com/city/malvan/chivla-beach"},
];

function Photo({ name, lang, wide = false, priority = false }: { name: string; lang: number; wide?: boolean; priority?: boolean }) {
  const farm = name === "orchards";
  const base = farm ? "/images/gallery-edited/2" : `/images/konkan/${name}`;
  const small = farm ? 400 : 600;
  const large = farm ? 1350 : 1500;
  return <img src={`${base}-${small}.webp`} srcSet={`${base}-${small}.webp ${small}w, ${base}-${large}.webp ${large}w`}
    sizes={wide ? "100vw" : "(max-width: 700px) 94vw, 48vw"} alt={captions[name][lang]}
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />;
}

function Credits({ lang }: { lang: number }) {
  return <details className={s.credits}><summary>{lang ? "छायाचित्रांचे श्रेय व परवाने" : "Photography & licences"}</summary>
    <p>{lang ? "छायाचित्रे आकार बदलून WebP स्वरूपात दिली आहेत. प्रत्येक आवृत्तीसाठी मूळ परवाना खाली दिला आहे." : "Photographs are resized and converted to WebP. Each edition is offered under the licence linked below."}</p>
    {Object.entries(credits).map(([id, credit]) => <p key={id}><a href={credit.source}>{captions[id][lang]}</a> · {credit.artist} · <a href={credit.terms}>{credit.license}</a></p>)}
    <p>{lang ? "नारिंग्रे बागेचे छायाचित्र — शेवाळे फार्म संग्रह." : "Naringre orchard photograph · Shewale farm collection."}</p>
  </details>;
}

export default function Heritage({ slug }: { slug?: string }) {
  const lang = useStore().lang === "mr" ? 1 : 0;
  const story = stories.find(item => item.slug === slug);
  const home = lang ? "कोकण वारसा" : "Konkan Heritage";
  const related = story?.related.map(id => stories.find(item => item.slug === id)!);
  return <main className={s.page}>
    {story ? <article className={s.article}><div aria-hidden="true" className="heritage-progress"/>
      <Link className={s.back} href={`/heritage#${story.slug}`}><ArrowLeft size={16} />{lang ? "वारसा विभागात परत" : "Back to Heritage"}</Link>
      <header><span className={s.label}>{story.location[lang]}</span><h1>{story.title[lang]}</h1><p>{story.lead[lang]}</p></header>
      <figure><Photo name={story.photo} lang={lang} wide priority /><figcaption>{captions[story.photo][lang]}</figcaption></figure>
      <div className={s.prose}>{story.body.map(pair => <p key={pair[0]}>{pair[lang]}</p>)}
        <a href={story.source}>{lang ? "संदर्भ व अधिक माहिती" : "Source & further reading"} ↗</a>
      </div>
      <h2>{lang ? "संबंधित वारसा" : "Related stories"}</h2>
      <div className={s.related}>{related?.map(item => <Link key={item.slug} href={`/heritage/${item.slug}`}><Photo name={item.photo} lang={lang} /><strong>{item.title[lang]}</strong><ArrowUpRight size={19}/></Link>)}</div>
    </article> : <>
      <header className={s.hero}><Photo name="coast" lang={lang} wide priority />
        <div><span>{lang ? "महाराष्ट्राचा दक्षिण कोकण" : "Southern Konkan, Maharashtra"}</span><h1>{home}</h1>
          <p>{lang ? "मालवणच्या होड्यांपासून देवगडच्या आंब्यांच्या वाडीपर्यंत, किनाऱ्याचे जग सात कथांतून अनुभवा." : "From Malvan’s fishing boats to the mango wadis of Devgad, discover a coast through seven stories."}</p>
          <a href="#visit-devgad">{lang ? "जवळची ठिकाणे पाहा" : "Explore nearby places"} <ArrowDown size={16}/></a>
        </div>
      </header>
      <section id="visit-devgad" className={s.places} aria-labelledby="places-title">
        <h2 id="places-title">{lang ? "देवगडच्या आसपास फिरायला" : "Places to visit around Devgad"}</h2>
        <div>{places.map(place => <article key={place.photo}><Photo name={place.photo} lang={lang}/>
          <div><h3>{place.name[lang]}</h3><p>{place.note[lang]}</p>
          <a href={place.source}>{lang ? "स्थळाची माहिती" : "Visitor guide"} ↗</a></div></article>)}</div>
      </section>
      <details className={s.contents}><summary>{lang ? "विषयानुसार कथा निवडा" : "Choose a story by subject"}</summary>
        <nav aria-label={home}>{stories.map(item => <Link key={item.slug} href={`/heritage/${item.slug}`}>{item.title[lang]} <ArrowUpRight size={15}/></Link>)}</nav>
      </details>
      <section id="stories" className={s.collection} aria-label={home}>
        {stories.map(item => <Link id={item.slug} href={`/heritage/${item.slug}`} key={item.slug} className={s.story}>
          <div className={s.frame}><Photo name={item.photo} lang={lang} /></div>
          <div className={s.copy}><span className={s.label}>{item.location[lang]}</span><h2>{item.title[lang]}</h2><p>{item.lead[lang]}</p>
            <span className={s.read}>{lang ? "सविस्तर वाचा" : "Read the story"} <ArrowUpRight size={17}/></span>
          </div>
        </Link>)}
      </section>
      <div className={s.actions}><Link className="btn gold" href="/shop">{lang ? "हापूस खरेदी करा" : "Shop Devgad Hapus"}</Link><a className="btn secondary" href={whatsappUrl(lang ? "नारिंग्रेच्या बागेबद्दल माहिती हवी आहे." : "I’d like to learn about the Naringre orchard.")}>{lang ? "बागेबद्दल विचारा" : "Ask about the orchard"}</a></div>
    </>}
    <Credits lang={lang}/>
  </main>;
}
