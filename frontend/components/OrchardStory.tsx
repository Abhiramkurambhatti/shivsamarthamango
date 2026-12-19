import Link from "next/link";
import { ArrowRight, CircuitBoard, ScanLine } from "lucide-react";
import styles from "./OrchardStory.module.css";

const mango = "/images/gallery-edited/11-800.webp";
const orchard = "/images/gallery-edited/2-800.webp";

export function OrchardHighlights({ mr }: { mr: boolean }) {
  return <div className={`container ${styles.highlights}`} lang={mr ? "mr" : "en"}>
    <Link href="/story#quality">
      <img src="/images/gallery-edited/11-400.webp" alt="" loading="lazy"/>
      <div>
        <h3>{mr ? "प्रत्येक आंब्याची गुणवत्ता, आमची जबाबदारी." : "Quality Behind Every Mango."}</h3>
        <p>{mr ? "अर्धवट पिकलेल्या आंब्याची आतील गुणवत्ता तपासण्यासाठी आम्ही स्कॅनिंगची मदत घेतो." : "We scan semi-ripe mangoes to help check the fruit beneath the skin."}</p>
        <span>{mr ? "गुणवत्ता तपासणी जाणून घ्या" : "Discover Our Quality Process"} <ArrowRight size={16}/></span>
      </div>
    </Link>
    <Link href="/story#smart-farming">
      <CircuitBoard size={38} strokeWidth={1.3} aria-hidden/>
      <div>
        <h3>{mr ? "पारंपरिक शेती, आधुनिक AI तंत्रज्ञान!" : "Traditional Farming. Powered by AI."}</h3>
        <span>{mr ? "आमच्या शेतीविषयी वाचा" : "How we use AI in the orchard"} <ArrowRight size={16}/></span>
      </div>
    </Link>
  </div>;
}

export function OrchardStory({ mr }: { mr: boolean }) {
  return <div className={styles.story} lang={mr ? "mr" : "en"}>
    <section id="quality" aria-labelledby="quality-title" className={styles.quality}>
      <figure>
        <img src={mango} alt={mr ? "ताटात ठेवलेले हापूस आंबे आणि कापलेला सोनेरी गर" : "Whole Alphonso mangoes and golden slices on a plate"} loading="lazy"/>
        <figcaption>{mr ? "देवगड हापूस · नारिंग्रे, सिंधुदुर्ग" : "Devgad Alphonso · Naringre, Sindhudurg"}</figcaption>
      </figure>
      <div>
        <small>{mr ? "गुणवत्तेचे वचन" : "Our mango quality promise"}</small>
        <h2 id="quality-title">{mr ? "उत्तम प्रतीचा हापूस, गुणवत्ता तपासणीनंतरच!" : "Quality You Can Trust, Taste You Can Love!"}</h2>
        <p>{mr ? "देवगडचा हापूस आंबा हा त्याच्या अप्रतिम चवीसाठी, सुगंधासाठी आणि नैसर्गिक गोडव्यासाठी ओळखला जातो. मात्र, नैसर्गिक कारणांमुळे किंवा अति तापमानाच्या परिणामामुळे काही आंब्यांमध्ये साका (Spongy Tissue) ही अंतर्गत समस्या निर्माण होऊ शकते. अशा आंब्यांचा बाहेरील रंग आणि स्वरूप चांगले दिसत असले, तरी आतून त्यांची गुणवत्ता अपेक्षेप्रमाणे नसू शकते." : "Devgad Alphonso mangoes are known for their rich aroma, natural sweetness and distinctive flavour. Some develop an internal disorder called spongy tissue (saka). Natural factors or exposure to excessive heat can contribute to it. The skin may look perfectly healthy even when the flesh inside falls short of our standards."}</p>
        <div className={styles.inspection}>
          <ScanLine aria-hidden size={30}/>
          <div>
            <h3>{mr ? "अर्धवट पिकलेल्या आंब्याची तपासणी" : "Checking the fruit as it ripens"}</h3>
            <p>{mr ? "आंबा अर्धवट पिकण्याच्या अवस्थेत आल्यानंतर त्याचे आधुनिक स्कॅनिंग मशीनच्या साहाय्याने परीक्षण केले जाते. या प्रक्रियेमुळे आंब्याच्या अंतर्गत गुणवत्तेची तपासणी करण्यास मदत होते आणि निकषांनुसार योग्य आंब्यांची निवड केली जाते." : "Once the mangoes are semi-ripe, we inspect them with modern scanning equipment. This helps us assess the flesh inside and select mangoes that meet our quality standards."}</p>
          </div>
        </div>
        <p>{mr ? "आमचा प्रयत्न एकच — प्रत्येक ग्राहकापर्यंत शक्य तितक्या उत्तम प्रतीचा, दर्जेदार आणि चविष्ट देवगड हापूस आंबा पोहोचवणे. आमच्यासाठी ग्राहकांचा विश्वास आणि समाधान जपणे सर्वांत महत्त्वाचे आहे." : "We want you to enjoy the taste of a carefully selected Devgad Alphonso. The care we take with each harvest is how we earn your trust."}</p>
      </div>
    </section>
    <section id="smart-farming" aria-labelledby="ai-title" className={styles.farming}>
      <div>
        <small><CircuitBoard aria-hidden size={26}/>{mr ? "नारिंग्रे येथील आमराई" : "In our Naringre orchard"}</small>
        <h2 id="ai-title">{mr ? "AI तंत्रज्ञानाच्या मदतीने आधुनिक आंबा शेती" : "AI-Powered Smart Mango Farming"}</h2>
        <p>{mr ? "कोकणातील पारंपरिक शेतीचा अनुभव हा आमच्या आंबा लागवडीचा पाया आहे. बागेत प्रत्यक्ष फिरून झाडांची पाहणी करताना मिळणारी माहिती आमच्या निर्णयांसाठी महत्त्वाची असते." : "Our approach to growing mangoes comes from years of farming in the Konkan. What we see as we walk through the orchard guides our decisions."}</p>
        <p>{mr ? "या अनुभवाला आम्ही कृत्रिम बुद्धिमत्तेची (AI) जोड देतो. बागेतील कामांचे नियोजन करण्यासाठी आणि हंगामभर शेतीच्या कामांचा आढावा घेण्यासाठी आम्ही या तंत्रज्ञानाची मदत घेतो. प्रत्येक टप्प्यावर आमचे लक्ष आंब्याच्या गुणवत्तेवर असते." : "We use artificial intelligence (AI) alongside that experience to help plan orchard work and keep track of how it progresses through the season. Mango quality remains our focus at every stage."}</p>
      </div>
      <img src={orchard} loading="lazy" alt={mr ? "नारिंग्रेच्या बागेत झाडावरील आंब्यांची पाहणी करताना शेवाळे" : "Mr Shewale examining mangoes on a tree in Naringre"}/>
    </section>
  </div>;
}
