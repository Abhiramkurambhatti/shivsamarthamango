"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";
import { useStore } from "./StoreProvider";

type Field = [string,string,string,"text"|"number"|"checkbox"|"textarea"];
const schema: Record<string,Field[]> = {
  packs: [
    ["nameEn","English name","इंग्रजी नाव","text"],["nameMr","Marathi name","मराठी नाव","text"],
    ["price","Selling price (₹)","विक्री किंमत (₹)","number"],["originalPrice","Original price (₹)","मूळ किंमत (₹)","number"],
    ["weight","Weight range","वजनाची मर्यादा","text"],["weightKg","Packed weight (kg)","पेटीचे वजन (किलो)","number"],
    ["boxTypeEn","Packaging (English)","पेटीचा प्रकार (इंग्रजी)","text"],["boxTypeMr","Packaging (Marathi)","पेटीचा प्रकार (मराठी)","text"],
    ["grade","Grade","प्रत","text"],["position","Display order","क्रम","number"],
    ["popular","Popular","लोकप्रिय","checkbox"],["active","Show on homepage","मुख्यपृष्ठावर दाखवा","checkbox"]],
  guides:[["title_en","English title","इंग्रजी शीर्षक","text"],["title_mr","Marathi title","मराठी शीर्षक","text"],
    ["body_en","English description","इंग्रजी माहिती","textarea"],["body_mr","Marathi description","मराठी माहिती","textarea"],
    ["image","Image URL or local image path","छायाचित्राची लिंक किंवा पथ","text"],["position","Display order","क्रम","number"]],
  pins:[["pincode","Six-digit PIN code","सहा अंकी पिनकोड","text"],["available","Delivery available","डिलिव्हरी उपलब्ध","checkbox"]]
};
type Row = Record<string,string|number|boolean>;
function headers(){
  const token=localStorage.getItem("shivsamarth_admin_token") || sessionStorage.getItem("shivsamarth_admin_token");
  return {"Content-Type":"application/json",Authorization:`Bearer ${token || ""}`};
}
function Editor({kind,mr}:{kind:string;mr:boolean}){
  const [rows,setRows]=useState<Row[]>([]), [draft,edit]=useState<Row|null>(null);
  const [notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);
  const endpoint=`${API_URL}/admin/${kind}/`;
  useEffect(()=>{
    const abort=new AbortController();
    fetch(endpoint,{headers:headers(),signal:abort.signal,cache:"no-store"}).then(async r=>{
      if(!r.ok) throw Error(String(r.status));setRows(await r.json());setReady(true);
    }).catch(()=>{if(!abort.signal.aborted)setNotice(mr?"माहिती मिळाली नाही. पुन्हा लॉग इन करा.":"Could not load records. Check your admin login.")});
    return ()=>abort.abort();
  },[endpoint,mr]);
  async function save(remove=false){
    if(!draft || busy)return;
    if(remove && !confirm(mr?"ही नोंद काढायची का?":"Delete this record?")) return;
    setBusy(true);setNotice("");
    try {
      const r=await fetch(endpoint+(draft.id ? draft.id+"/":""),{headers:headers(),method:remove?"DELETE":draft.id?"PUT":"POST",body:remove?undefined:JSON.stringify(draft)});
      if(!r.ok){const errors=await r.json();throw Error(Object.entries(errors).map(([key,val])=>key+" · "+val).join(" "));}
      const record=remove?null:await r.json();
      setRows(old=>record ? (draft.id?old.map(x=>x.id===draft.id?record:x):[...old,record]):old.filter(x=>x.id!==draft.id));
      edit(null);setNotice(mr?"बदल जतन केले.":"Changes saved.");
    }catch(e){setNotice(e instanceof Error?e.message:"Request failed");}finally{setBusy(false);}
  }
  return <div className="editor-body"><div className="editor-list">
    {rows.map(r=><button key={String(r.id)} disabled={busy} onClick={()=>{edit({...r});setNotice("")}}>{String(r[mr?"nameMr":"nameEn"]||r[mr?"title_mr":"title_en"]||r.pincode)} {kind==="pins" && (r.available?"✓":"—")}</button>)}
    <button disabled={!ready||busy} onClick={()=>edit(Object.fromEntries(schema[kind].map(([key,,,type])=>[key,type==="checkbox"?["available","active"].includes(key):key==="position"?0:""])))}>+ {mr?"नवीन नोंद":"Add record"}</button>
  </div>{draft && <form onSubmit={e=>{e.preventDefault();void save()}}><fieldset disabled={busy}>
    {schema[kind].map(([key,en,mar,type])=><label key={key}>{mr?mar:en}
      {type==="textarea"?<textarea required value={String(draft[key])} onChange={e=>edit({...draft,[key]:e.target.value})}/>:
      type==="checkbox"?<input type="checkbox" checked={Boolean(draft[key])} onChange={e=>edit({...draft,[key]:e.target.checked})}/>:
      <input required type={type} min={type==="number"?0:undefined} step={key==="weightKg"?"0.01":undefined} pattern={key==="pincode"?"[1-9][0-9]{5}":undefined} value={String(draft[key])} onChange={e=>edit({...draft,[key]:e.target.value})}/>}
    </label>)}</fieldset><div className="editor-list"><button disabled={busy}>{mr?"जतन करा":"Save changes"}</button><button type="button" disabled={busy} onClick={()=>edit(null)}>{mr?"रद्द करा":"Cancel"}</button>{!!draft.id && <button type="button" disabled={busy} onClick={()=>void save(true)}>{mr?"काढा":"Delete"}</button>}</div></form>}
    <p role="status">{notice}</p></div>;
}
export default function HomepageEditors(){
  const [kind,setKind]=useState("packs");const mr=useStore().lang==="mr";
  return <section className="homepage-editors"><h2>{mr?"मुख्यपृष्ठ आणि डिलिव्हरी":"Homepage & delivery settings"}</h2>
    <div className="editor-list">{[["packs","Peti packs","आंब्याच्या पेट्या"],["guides","Hapus guide","हापूस माहिती"],["pins","Delivery PIN codes","डिलिव्हरी पिनकोड"]].map(([key,en,mar])=><button key={key} aria-pressed={kind===key} onClick={()=>setKind(key)}>{mr?mar:en}</button>)}</div>
    {kind === "pins" ? <p>{mr ? "महाराष्ट्रातील सर्व वैध पिनकोडवर डिलिव्हरी उपलब्ध आहे. पिनकोड टपाल निर्देशिकेतून तपासले जातात." : "Delivery covers all listed Maharashtra PIN codes. Coverage is checked automatically against the postal directory."}</p> : <Editor key={kind} kind={kind} mr={mr}/>}</section>;
}
