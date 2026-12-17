"use client";

/* Media README: to re-encode a prepared 30-second timeline for fast seeking:
   ffmpeg -i konkan-timeline.mp4 -an -c:v libx264 -preset fast -crf 20 -g 10 -keyint_min 10 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart frontend/public/assets/konkan-heritage.mp4
   Set NEXT_PUBLIC_HERITAGE_RENDERER=canvas before building to use the bundled 24 fps WebP sequence. */
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import styles from "./flythrough.module.css";

const canvasMode = process.env.NEXT_PUBLIC_HERITAGE_RENDERER === "canvas";
const folder = "/assets/heritage-frames";
const beats = [
  { at:0, title:["Dawn in the Laterite Orchards","जांभ्या मातीतील आमराईची पहाट"], body:["Beneath the Hapus trees, the first light catches dew on golden fruit and the rust-red soil of Konkan.","पहिल्या उन्हात हापूसच्या फळांवरील दव चमकते. झाडांच्या पायाशी कोकणची लाल जांभी माती दिसते."] },
  { at:.15, title:["Where Palms Meet the Arabian Sea","नारळीच्या बागेतून अरबी समुद्राकडे"], body:["Beyond the orchard, coconut crowns give way to the blue-green edge of the Arabian Sea.","आमराईमागे नारळीच्या झावळ्या डोलतात. त्यापलीकडे अरबी समुद्राचे निळेहिरवे पाणी पसरते."] },
  { at:.32, title:["Guardians of the Coast","किनाऱ्याचे रखवालदार"], body:["Waves break against laterite ramparts. Farther below, explore Vijaydurg and the creeks that sheltered the Maratha fleet.","जांभ्या दगडाच्या तटांवर लाटा आदळतात. पुढील मार्गदर्शिकेत विजयदुर्ग आणि मराठा आरमाराला आसरा देणाऱ्या खाड्या जाणून घ्या."] },
  { at:.5, title:["Timeless Konkani Wadas","कौलारू कोकणी वाडे"], body:["Terracotta roofs lead into a sunlit courtyard. Deep eaves shelter the veranda through the monsoon.","तांबड्या कौलांच्या उतारांमधून उन्हाने उजळलेले अंगण दिसते. लांब पागोळ्या पावसाळ्यात ओसरीला आडोसा देतात."] },
  { at:.66, title:["A Feast of Tradition","कोकणचा पारंपरिक पाहुणचार"], body:["Alphonso slices, pink solkadhi and modak share a banana leaf in the shade of the courtyard.","अंगणातील सावलीत केळीच्या पानावर हापूसच्या फोडी, गुलाबी सोलकढी आणि मोदकांचा पाहुणचार सजतो."] },
  { at:.84, title:["The Eternal Konkan Horizon","कोकणचे अथांग क्षितिज"], body:["From above the tiled roofs, the orchard, fort and sea come together in the evening light.","कौलारू छपरांवरून नजर उंचावताच संध्याकाळच्या प्रकाशात आमराई, किल्ला आणि समुद्र एकाच दृश्यात सामावतात."] },
];
export default function Flythrough({lang}:{lang:number}) {
  const root=useRef<HTMLElement>(null), videoRef=useRef<HTMLVideoElement>(null), canvasRef=useRef<HTMLCanvasElement>(null);
  const caption=useRef<HTMLDivElement>(null);
  const [chapter,setChapter]=useState(0), [loading,setLoading]=useState(false), [fallback,setFallback]=useState(false);
  const index=useRef(0);
  useEffect(()=>{
    const el=root.current!, video=videoRef.current!, canvas=canvasRef.current!;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let disposed=false, cleanup=()=>{};
    async function setup(){
      const [{gsap},{ScrollTrigger}]=await Promise.all([import("gsap"),import("gsap/ScrollTrigger")]);
      if(disposed)return;
      gsap.registerPlugin(ScrollTrigger);
      function configure(){
        cleanup();
        if(media.matches){setFallback(true);setLoading(false);return;}
        setFallback(false);setLoading(true);
        el.dataset.active="true";
        let target=0, position=0, raf=0, near=false, ready=false, lastPaint=-1, closed=false, resizeRaf=0;
        const ctx=canvasMode?canvas.getContext("2d"):null;
        const sheets=new Map<number,HTMLImageElement>();
        function show(){if(!closed){ready=true;setLoading(false);schedule();}}
        function fail(){if(!closed){cleanup();setLoading(false);setFallback(true);}}
        const controller = new AbortController();
        let localFilm: string | undefined;
        async function prepareFilm() {
          try {
            const url = innerWidth <= 740 ? "/assets/konkan-heritage-mobile.mp4" : "/assets/konkan-heritage.mp4";
            const response = await fetch(url, {signal:controller.signal});
            if (!response.ok) throw new Error("Film unavailable");
            const length = Number(response.headers.get("content-length"));
            const reader = response.body?.getReader();
            let blob: Blob;
            if (reader) {
              const chunks: ArrayBuffer[] = [];
              let bytes = 0;
              while (true) {
                const {done,value} = await reader.read();
                if (done) break;
                chunks.push(new Uint8Array(value).buffer);
                bytes += value.byteLength;
                if (length) el.style.setProperty("--loaded",String(Math.min(.98,bytes/length)));
              }
              blob = new Blob(chunks,{type:"video/mp4"});
            } else blob = await response.blob();
            if (closed) return;
            localFilm = URL.createObjectURL(blob);
            video.src = localFilm;
            video.load();
          } catch { if (!closed) fail(); }
        }
        function loadSheet(n:number){
          if(n<0||n>=90||sheets.has(n))return;
          const im=new Image();sheets.set(n,im);
          im.onload=()=>{if(!ready)show();else schedule();};
          im.onerror=fail;im.src=folder+"/sheet-"+String(n).padStart(2,"0")+".webp";
        }
        function draw(){
          const n=Math.min(719,Math.round(position*719)), sheet=Math.floor(n/8);
          for(const [k,im] of sheets)if(Math.abs(k-sheet)>1){im.onload=im.onerror=null;sheets.delete(k);}
          loadSheet(sheet);loadSheet(sheet+(target>=position?1:-1));
          const im=sheets.get(sheet);
          if(!ctx||!im?.naturalWidth||lastPaint===n)return;
          const frameWidth=im.naturalWidth/4, frameHeight=im.naturalHeight/2;
          const scale=Math.max(canvas.width/frameWidth,canvas.height/frameHeight);
          const w=canvas.width/scale,h=canvas.height/scale;
          ctx.drawImage(im,(n%4)*frameWidth+(frameWidth-w)/2,(Math.floor(n/4)%2)*frameHeight+(frameHeight-h)/2,w,h,0,0,canvas.width,canvas.height);
          lastPaint=n;
        }
        function tick(){
          raf=0;if(closed||!near||!ready)return;
          position+=(target-position)*.08;
          if(Math.abs(target-position)<.00035)position=target;
          if(canvasMode)draw();
          else if(!video.seeking&&video.readyState>=2){
            // Seek to the centre of a source frame, including when scrolling backwards.
            const frames = Math.max(1, Math.round(video.duration * 24));
            const frame = Math.round(position * (frames - 1));
            if (Math.floor(video.currentTime * 24) !== frame) {
              video.currentTime = (frame + 0.5) / 24;
            }
          }
          const next=beats.reduce((acc,v,i)=>position>=v.at?i:acc,0);
          if(next!==index.current){index.current=next;setChapter(next);}
          const local=(position-beats[next].at)/((beats[next+1]?.at??1)-beats[next].at);
          const opacity=Math.min(1,next===0?1:local*11,next===5?1:(1-local)*11);
          if(caption.current){caption.current.style.opacity=String(opacity);caption.current.style.transform=`perspective(900px) translate3d(0,${(1-opacity)*12-local*5}px,${local*8}px)`;}
          el.style.setProperty("--cue",String(Math.max(0,1-position*50)));
          el.style.setProperty("--progress",String(position));
          if(position!==target)schedule();
        }
        function schedule(){if(!closed&&near&&!raf)raf=requestAnimationFrame(tick);}
        const trigger=ScrollTrigger.create({trigger:el,start:"top top",end:"bottom bottom",onUpdate:s=>{target=s.progress;schedule();}});
        target=position=trigger.progress;
        const io=new IntersectionObserver(([e])=>{near=e.isIntersecting;schedule();});io.observe(el);
        function resize(){
          cancelAnimationFrame(resizeRaf);
          resizeRaf=requestAnimationFrame(()=>{
            const previous=target,inside=previous>0&&previous<1;
            if(canvasMode){const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d);lastPaint=-1;}
            trigger.refresh();
            if(inside)window.scrollTo({top:trigger.start+previous*(trigger.end-trigger.start),behavior:"instant"});
            schedule();
          });
        }
        window.addEventListener("resize",resize);resize();
        const timer=window.setTimeout(()=>{if(!ready){if(!canvasMode&&video.readyState>=2)show();else fail();}},60000);
        cleanup=()=>{
          closed=true;clearTimeout(timer);io.disconnect();trigger.kill();cancelAnimationFrame(raf);cancelAnimationFrame(resizeRaf);
          window.removeEventListener("resize",resize);
          video.removeEventListener("canplaythrough",show);controller.abort();video.removeEventListener("seeked",schedule);video.removeEventListener("error",fail);
          if(video.hasAttribute("src")){video.removeAttribute("src");video.load();}
          if(localFilm)URL.revokeObjectURL(localFilm);
          for(const im of sheets.values())im.onload=im.onerror=null;
          sheets.clear();delete el.dataset.active;
        };
        if(canvasMode){if(ctx)loadSheet(0);else fail();}
        else{video.addEventListener("canplaythrough",show);video.addEventListener("seeked",schedule);video.addEventListener("error",fail);void prepareFilm();}
      }
      configure();media.addEventListener("change",configure);
      removePreference=()=>media.removeEventListener("change",configure);
    }
    let removePreference=()=>{};
    void setup().catch(()=>{if(!disposed){cleanup();setFallback(true);setLoading(false);}});
    return ()=>{disposed=true;removePreference();cleanup();};
  },[]);
  const home=lang?"कोकण वारसा":"Konkan Heritage";
  const explore=lang?"देवगडच्या आसपास फिरायला":"Explore around Devgad";
  function jump(i:number){
    const el=root.current!; window.scrollTo({top:scrollY+el.getBoundingClientRect().top+(el.offsetHeight-innerHeight)*Math.min(1,beats[i].at+.012),behavior:"smooth"});
  }
  return <section ref={root} className={styles.track} data-fallback={fallback} aria-label={home}>
    <div className={styles.stage}>
      <img className={styles.poster} src={folder+"/chapter-0.webp"} alt="" fetchPriority="high"/>
      <video ref={videoRef} hidden={canvasMode} muted playsInline preload="auto" disablePictureInPicture aria-hidden="true"/>
      <canvas ref={canvasRef} hidden={!canvasMode} aria-hidden="true"/>
      <div className={styles.shade}/>
      <div className={styles.identity}><h1>{home}</h1><a href="#visit-devgad">{lang?"मार्गदर्शिका":"Visitor guide"} ↗</a></div>
      <div ref={caption} className={styles.caption}><h2>{beats[chapter].title[lang]}</h2><p>{beats[chapter].body[lang]}</p>
      {chapter===5&&<a href="#visit-devgad">{explore} <ArrowUpRight size={17}/></a>}</div>
      <nav className={styles.dots} aria-label={lang?"दृश्ये":"Film chapters"}>{beats.map((b,i)=><button key={b.at} type="button" aria-label={b.title[lang]} aria-current={chapter===i?"step":undefined} title={b.title[lang]} onClick={()=>jump(i)}><span/></button>)}</nav>
      <div className={styles.cue}><ArrowDown size={16}/>{lang?"पाहण्यासाठी स्क्रोल करा":"Scroll to explore"}</div>
      <div className={styles.line}/>
      {loading&&<div className={styles.loading} role="status">{lang?"कोकणचे दृश्य उघडत आहे":"Loading the Konkan flythrough"}<i/></div>}
    </div>
    <div className={styles.cards}><h1>{home}</h1>{beats.map((b,i)=><article key={b.at}><img src={folder+"/chapter-"+i+".webp"} loading="lazy" alt=""/><div><h2>{b.title[lang]}</h2><p>{b.body[lang]}</p></div></article>)}<a href="#visit-devgad">{explore} ↗</a></div>
  </section>;
}
