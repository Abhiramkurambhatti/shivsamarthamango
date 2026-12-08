"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";
import { useStore } from "./StoreProvider";

interface Review {
  name: string;
  locationMr: string;
  locationEn: string;
  rating: number;
  petiMr: string;
  petiEn: string;
  commentMr: string;
  commentEn: string;
}

const REVIEWS: Review[] = [
  {
    name: "अमित जोशी (Amit Joshi)",
    locationMr: "कोथरूड, पुणे",
    locationEn: "Kothrud, Pune",
    rating: 5,
    petiMr: "२ डझन देवगड फॅमिली पेटी",
    petiEn: "2 Dozen Devgad Family Peti",
    commentMr:
      "गेली कित्येक वर्षे पुण्यात आंबे खातोय, पण शिवसमर्थ हापूसची पेटी उघडल्यावर जो सुगंध घरात पसरला तो अविस्मरणीय होता! गराची चव एकदम गोड आणि एकही धागा नाही. मुले तर खूप खुश झाली.",
    commentEn:
      "Ordered 2 dozen petis to Kothrud, Pune. The natural aroma filled our whole living room the moment we opened the box! 100% genuine Devgad sweetness with zero fiber.",
  },
  {
    name: "डॉ. सुप्रिया कुलकर्णी (Dr. Supriya Kulkarni)",
    locationMr: "दादर, मुंबई",
    locationEn: "Dadar, Mumbai",
    rating: 5,
    petiMr: "४ डझन उत्सव लाकडी पेटी",
    petiEn: "4 Dozen Wooden Heritage Peti",
    commentMr:
      "कार्बाईडमुक्त नैसर्गिक आडीत पिकवलेला आंबा असा असतो हे पहिल्यांदाच कळले. मुंबईत सहसा भेसळयुक्त आंबे मिळतात. शिवसमर्थ फार्मचे आंबे थेट बागेतून आले आणि दर्जा अप्रतिम होता.",
    commentEn:
      "As a doctor, zero-carbide natural ripening was my top priority. Shiv Samarth's GI-tagged Devgad Alphonso delivered pure traditional taste safely.",
  },
  {
    name: "राजेश पाटील (Rajesh Patil)",
    locationMr: "वाशी, नवी मुंबई",
    locationEn: "Vashi, Navi Mumbai",
    rating: 5,
    petiMr: "१ डझन सप्रेम भेट बॉक्स",
    petiEn: "1 Dozen Gift Peti",
    commentMr:
      "नातेवाईकांना भेट देण्यासाठी ३ पेट्या मागवल्या होत्या. व्हॉट्सॲपवर १-क्लिकमध्ये ऑर्डर झाली आणि दुसऱ्याच दिवशी सकाळी पोहोचल्या. पॅकिंग आणि आकाराची प्रत अतिशय उच्च दर्जाची होती.",
    commentEn:
      "Sent 3 gift petis to relatives. Easy 1-click WhatsApp booking and received next morning in perfect condition with traditional straw packing.",
  },
  {
    name: "सचिन देशपांडे (Sachin Deshpande)",
    locationMr: "इंदिरानगर, बंगळुरू (NRI Family)",
    locationEn: "Indiranagar, Bengaluru",
    rating: 5,
    petiMr: "२ डझन एक्सप्रेस एअर कार्गो",
    petiEn: "2 Dozen Air Cargo Peti",
    commentMr:
      "बंगळुरूमध्ये अस्सल कोकणचा हापूस मिळणे दुरापास्त होते. देवगड नारिंग्रे बागेतून अवघ्या ४८ तासांत सुस्थितीत आंबे पोहोचले. मूळ कोकणची आठवण ताजी झाली!",
    commentEn:
      "Living in Bengaluru, finding authentic Konkan Alphonso was tough. Delivered in 48 hours in immaculate condition with fresh seaside sweetness.",
  },
];

const GOOGLE_REVIEW_URL = "https://www.google.com/search?q=shewale+agro+farm+%7Bshiv+samarth+hapus%7D+devgad#irp=&lrd=0x3bea9f001855dc6b:0xeb74487a0933e7cb,3,,,,";

export default function CustomerReviews() {
  const isMr = useStore().lang === "mr";
  const [index, setIndex] = useState(0);
  const review = REVIEWS[index];
  const number = new Intl.NumberFormat(isMr ? "mr-IN" : "en-IN", { numberingSystem: isMr ? "deva" : "latn" });

  function step(direction: number) {
    setIndex((current) => (current + direction + REVIEWS.length) % REVIEWS.length);
  }

  return (
    <section className="section customer-reviews" id="customer-reviews" aria-labelledby="customer-reviews-title">
      <div className="container">
        <div className="section-head-center">
          <h2 id="customer-reviews-title">{isMr ? "हापूस खाल्लेल्यांच्या आठवणी" : "The first bite, in your words"}</h2>
          <p>{isMr ? "आंब्याची पेटी उघडल्यापासून शेवटच्या घासापर्यंतचे ग्राहकांचे अनुभव." : "From opening the peti to taking the last bite, here’s what customers remember."}</p>
        </div>

        <div className="customer-reviews-grid">
          <div className="customer-review-card">
            <div className="customer-review-entry" aria-live="polite" aria-atomic="true">
              <div className="customer-review-stars" role="img" aria-label={isMr ? `५ पैकी ${number.format(review.rating)} तारे` : `${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }, (_, star) => (
                  <Star key={star} size={17} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <figure key={index}>
                <blockquote>{isMr ? review.commentMr : review.commentEn}</blockquote>
                <figcaption>
                  <strong>{review.name}</strong>
                  <span>{isMr ? review.locationMr : review.locationEn} · {isMr ? review.petiMr : review.petiEn}</span>
                </figcaption>
              </figure>
            </div>
            <Quote className="customer-review-quote" size={100} strokeWidth={1} aria-hidden="true" />
            <div className="customer-review-controls">
              <button className="iconbtn" type="button" onClick={() => step(-1)} aria-label={isMr ? "मागील अभिप्राय" : "Previous review"}>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <span aria-hidden="true">{number.format(index + 1)} / {number.format(REVIEWS.length)}</span>
              <button className="iconbtn" type="button" onClick={() => step(1)} aria-label={isMr ? "पुढील अभिप्राय" : "Next review"}>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="customer-review-invite">
            <div>
              <h3>{isMr ? "तुमची हापूसची आठवण सांगा" : "How was your peti?"}</h3>
              <p>{isMr ? "चव, सुगंध किंवा डिलिव्हरीचा अनुभव Google वर शेअर करा." : "Tell us how the mangoes tasted or how your box arrived. Share your experience on Google."}</p>
              <a className="btn gold" href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
                {isMr ? "Google वर अभिप्राय लिहा" : "Write a Google review"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
