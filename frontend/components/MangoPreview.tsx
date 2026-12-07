"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, RotateCcw } from "lucide-react";
import styles from "./MangoPreview.module.css";

const Model=dynamic(()=>import("./MangoModel"),{ssr:false});
class SceneBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed?null:this.props.children;}
}

export default function MangoPreview({mr,product=false}:{mr:boolean;product?:boolean}){
  const root=useRef<HTMLElement>(null);
  const drag=useRef<number|null>(null);
  const [enabled,enable]=useState(false),[ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [progress,setProgress]=useState(0),[turn,setTurn]=useState(0);
  useEffect(()=>{
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function sync(){ enable(product || !motion.matches); setReady(false); setFailed(false); }
    sync(); motion.addEventListener("change",sync);
    return ()=>motion.removeEventListener("change",sync);
  },[product]);
  useEffect(()=>{
    if (!enabled || product) return;
    const header = document.querySelector("header.header");
    const measure = () => root.current?.style.setProperty("--preview-header", (header?.getBoundingClientRect().height ?? 0) + "px");
    measure();
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    gsap.registerPlugin(ScrollTrigger);
    const state={value:0};
    const tween=gsap.to(state,{value:1,ease:"none",onUpdate:()=>setProgress(state.value),
      scrollTrigger:{trigger:root.current,start:"top 70px",end:"bottom bottom",scrub:.8}});
    return ()=>{observer.disconnect();tween.scrollTrigger?.kill();tween.kill();};
  },[enabled,product]);
  const scene=<div className={styles.scene} style={{touchAction:product?"pan-y":undefined}}
    onPointerDown={e=>{if(product && ready){drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}}
    onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}
    onPointerMove={e=>{if(drag.current!==null){const delta=e.clientX-drag.current;drag.current=e.clientX;setTurn(t=>t+delta*.012);}}}>
    <img className={styles.photo} hidden={ready} src="/images/varieties/alphonso-selection.jpg" alt={mr?"देवगड हापूस":"Devgad Alphonso mangoes"}/>
    {enabled && <SceneBoundary onFailure={()=>{enable(false);setReady(false);setFailed(true);}}><Model turn={turn} progress={progress} onReady={()=>setReady(true)}/></SceneBoundary>}
  </div>;
  return <section ref={root} id={product?undefined:"mango-opening"} className={product?styles.viewer:styles.track} data-motion={enabled}>
    {product?<>{scene}{failed && <p role="status" className={styles.fallback}>{mr?"या उपकरणावर फोटो दाखवला आहे.":"Showing the product photo because 3D is unavailable on this device."}</p>}{ready && <div className={styles.controls}>
      <button onClick={()=>setTurn(t=>t+Math.PI/4)}><RotateCcw size={16}/>{mr?"फिरवा":"Rotate"}</button>
      <button aria-pressed={progress===1} onClick={()=>setProgress(p=>1-p)}>{progress?(mr?"पूर्ण आंबा":"Whole mango"):(mr?"आतून पाहा":"See inside")}</button>
    </div>}</>:<div className={styles.stage}><div className={styles.inner}>
      <div className={styles.copy}><img width="104" height="74" src="/images/brand-intro/shiv-samarth.svg" alt="शिवसमर्थ देवगड हापूस"/>
        <p>{mr?"शेवाळे ॲग्रो फार्म · नारिंग्रे":"Shewale Agro Farm · Naringre"}</p>
        <h1>{mr?"देवगडचा हापूस":"Devgad Alphonso"}</h1>
        <span>{mr?"आमच्या किनाऱ्यालगतच्या बागेतून, थेट तुमच्या ताटात.":"From our coastal orchard to your table."}</span>
        <div className={styles.links}><Link href="/shop">{mr?"आंबे खरेदी करा":"Shop mangoes"} <ArrowRight size={17}/></Link>
        <Link href="/product/devgad-hapus-alphonso?preview=3d">{mr?"हापूस जवळून पाहा":"Explore Alphonso"}</Link></div>
      </div>{scene}</div></div>}
  </section>;
}
