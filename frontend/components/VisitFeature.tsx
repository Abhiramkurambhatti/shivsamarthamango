"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { photoSources } from "./SeasonMedia";
import { chouhan, specialVisit } from "@/app/gallery/visits";
import archive from "@/app/gallery/photos.json";
import styles from "./VisitFeature.module.css";

const presentation = archive.find(photo => photo.id === specialVisit.ids[0])!;

export function VisitFeature({detail = false}: {detail?: boolean}) {
  const mr = useStore().lang === "mr";
  const Title = detail ? "h1" : "h2";
  return <section className={styles.feature} aria-labelledby="special-title">
    <div className={styles.inner}>
      <figure>
        <img {...photoSources(presentation)} width={presentation.width} height={presentation.height}
          sizes="(max-width: 760px) 88vw, (max-width: 1200px) 42vw, 480px"
          loading={detail ? "eager" : "lazy"}
          alt={mr ? "श्री. शिवराज सिंह चौहान यांना हापूसची पेटी भेट देताना" : "Presenting our box of Alphonso mangoes to Shri Shivraj Singh Chouhan"} />
      </figure>
      <div>
        <span className={styles.kicker}>{mr ? "बागेच्या आठवणी" : "From the orchard journal"}</span>
        <Title id="special-title">{detail
          ? (mr ? "आमच्या हापूसचा विशेष गौरव" : "A Special Recognition for Our Alphonso Mangoes")
          : (mr ? "शेवाळे आंबेवाले यांच्यासाठी अभिमानाचा क्षण" : "A Moment of Pride for Shewale’s Ambewale")}</Title>
        <div className={styles.byline}><strong>{chouhan[mr ? 1 : 0]}</strong>{chouhan[mr ? 3 : 2]}</div>
        <p>{mr ? "नारिंग्रे येथील आमच्या बागेचा हापूस श्री. शिवराज सिंह चौहान यांना भेट देण्याचा मान आम्हाला मिळाला. त्यांनी आमच्या आंब्यांचे केलेले कौतुक संपूर्ण कुटुंबासाठी आनंदाचा क्षण होता." : "We had the honour of presenting Shri Shivraj Singh Chouhan with a box of Hapus from our orchard in Naringre. His appreciation of the fruit meant a great deal to our family."}</p>
        {!detail && <Link href="/shivraj-singh-chouhan">{mr ? "या खास भेटीबद्दल अधिक वाचा" : "Read More About This Special Visit"} <ArrowRight size={19}/></Link>}
      </div>
    </div>
  </section>;
}
