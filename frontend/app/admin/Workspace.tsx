"use client";

import { useEffect, useState, type FormEvent } from "react";
import { portal, type Identity } from "@/lib/portal";
import HomepageEditors from "@/components/HomepageEditors";
import type { ProductItem, OrderItem, EnquiryItem } from "./Owner";
import styles from "./portal.module.css";

type Member = {id?:number;email:string;active:boolean;role:"MANAGER"|"STAFF";pricing:boolean;content:boolean;orders:number[];products:number[]};
type Catalog = {products:ProductItem[];orders:OrderItem[]};
type EventRow = {id:number;actor__username:string;created:string;action:string;target:string};

function message(error:unknown) {
  return error instanceof Error ? error.message : "Request failed. Try again.";
}

export function Account({user}:{user:Identity}) {
  const [notice,tell]=useState("");
  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=e.currentTarget;
    try {
      await portal("admin/password",Object.fromEntries(new FormData(form)));
      form.reset();tell("Password changed. Other sessions will require a new sign in.");
    } catch(err){tell(message(err))}
  }
  return <section className={styles.workspace}>
    <h2>Account settings</h2>
    <p>{user.email || user.username} · {user.role}</p>
    <form onSubmit={save}>
      <label>Current password<input type="password" required name="current" autoComplete="current-password"/></label>
      <label>New password · at least 12 characters<input type="password" name="password" autoComplete="new-password" required minLength={12}/></label>
      <button>Change password</button>
    </form>
    {notice && <p role="status">{notice}</p>}
  </section>
}

function MemberForm({member,products,orders,saved}:{member?:Member;saved:(notice:string)=>void}&Catalog){
  const [manager,setManager]=useState(member?.role==="MANAGER");
  const [busy,wait]=useState(false);
  const [error,tell]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget, data=new FormData(form);
    wait(true);tell("");
    try {
      const res=await portal<Member & {invited?:boolean}>("admin/team",{
        id:member?.id,email:member?.email || data.get("email"),role:manager?"MANAGER":"STAFF",
        active:data.has("active"),pricing:manager && data.has("pricing"),content:manager && data.has("content"),
        products:manager?data.getAll("products").map(Number):[],orders:manager?[]:data.getAll("orders").map(Number)
      },member?"PATCH":"POST");
      if(!member){form.reset();setManager(false)}
      saved(member?"Access updated. The team member must sign in again.":res.invited?"Invitation sent.": "Account saved. No email was sent. Check activation and email configuration, then use Forgot password.");
    }catch(err){tell(message(err))}finally{wait(false)}
  }
  return <form onSubmit={submit}>
    {!member && <label>Team email<input type="email" required name="email" autoComplete="off"/></label>}
    <label>Role<select name="role" value={manager?"MANAGER":"STAFF"} onChange={e=>setManager(e.target.value==="MANAGER")}>
      <option value="STAFF">Staff · assigned deliveries</option><option value="MANAGER">Manager · operations</option>
    </select></label>
    <label><input name="active" type="checkbox" defaultChecked={member?.active ?? true}/> Account active</label>
    {manager ? <>
      <label><input name="pricing" type="checkbox" defaultChecked={member?.pricing}/> Edit assigned product prices</label>
      <label><input name="content" type="checkbox" defaultChecked={member?.content}/> Edit homepage content, peti packs require pricing access</label>
      <fieldset><legend>Assigned products</legend>{products.map(p=><label key={p.id}>
        <input name="products" type="checkbox" value={p.id} defaultChecked={member?.products.includes(p.id)}/> {p.name} · {p.weight_kg} kg
      </label>)}</fieldset>
    </> : <fieldset><legend>Assigned orders</legend>
      {!orders.length && <p>No orders yet. You can assign them later.</p>}
      {orders.map(o=><label key={o.id}><input name="orders" type="checkbox" value={o.id} defaultChecked={member?.orders.includes(o.id)}/> {o.order_number} · {o.status}</label>)}
    </fieldset>}
    {error && <p role="alert">{error}</p>}
    <button disabled={busy}>{member?"Save permissions":"Create account & invite"}</button>
  </form>
}

export function Team(props:Catalog) {
  const [members,set]=useState<Member[]>([]);
  const [notice,tell]=useState("");
  function load(){portal<Member[]>("admin/team").then(set).catch(e=>tell(message(e)))}
  useEffect(load,[]);
  function saved(text:string){tell(text);load()}
  return <section className={styles.workspace}>
    <h2>Team & access</h2><p>Managers handle all orders and enquiries. Staff see only their assigned deliveries.</p>
    {notice && <p role="status">{notice}</p>}
    <details><summary>Invite a team member</summary><MemberForm {...props} saved={saved}/></details>
    {members.map(m=><details key={m.id}><summary>{m.email} · {m.role} · {m.active?"Active":"Inactive"}</summary>
      <MemberForm {...props} member={m} saved={saved}/>
    </details>)}
  </section>
}

export function Activity() {
  const [rows,set]=useState<EventRow[]>([]);
  const [error,tell]=useState("");
  useEffect(()=>{portal<EventRow[]>("admin/events").then(set).catch(e=>tell(message(e)))},[]);
  return <section className={styles.workspace}><h2>Activity log</h2>
    <p>{error || "Latest 200 administrative events"}</p>
    {rows.map(r=><article key={r.id}><strong>{r.action} · {r.target}</strong><br/>
      {r.actor__username} · {new Date(r.created).toLocaleString()}</article>)}
  </section>
}

export function Operations({user,logout}:{user:Identity;logout:()=>void}) {
  const manager=user.role==="MANAGER";
  const [tab,select]=useState("Orders");
  const [orders,setOrders]=useState<OrderItem[]>([]);
  const [products,setProducts]=useState<ProductItem[]>([]);
  const [enquiries,setEnquiries]=useState<EnquiryItem[]>([]);
  const [notice,tell]=useState("");
  const [version,reload]=useState(0);
  useEffect(()=>{
    const fail=(e:unknown)=>tell(message(e));
    portal<OrderItem[]>("orders").then(setOrders).catch(fail);
    if(manager){
      portal<ProductItem[]>("products/?all=true").then(setProducts).catch(fail);
      portal<EnquiryItem[]>("enquiries").then(setEnquiries).catch(fail);
    }
  },[version,manager]);
  async function save(path:string,body:object){
    try{await portal(path,body,"PATCH");tell("Changes saved.");reload(v=>v+1)}
    catch(err){tell(message(err))}
  }
  const next:Record<string,string>={confirmed:"processing",processing:"shipped",shipped:"completed"};
  return <main className={styles.workspace} style={{minHeight:"100vh"}}><div>
    <div className={styles.row}><div><small>SHIV SAMARTH HAPUS · {user.role}</small>
      <h1>{manager?"Farm operations":"Assigned deliveries"}</h1>{user.email}</div>
      <button onClick={logout}>Sign out</button></div>
    <nav>{["Orders",...(manager?["Inventory","Enquiries"]:[]),...(user.content?["Content"]:[]),"Account"].map(t=>
      <button key={t} aria-pressed={tab===t} onClick={()=>{select(t);tell("")}}>{t}</button>)}</nav>
    {notice && <p role="status">{notice}</p>}
    {tab==="Account" && <Account user={user}/>}
    {tab==="Content" && user.content && <HomepageEditors allowPacks={user.pricing}/>}
    {tab==="Orders" && <><h2>{orders.length} {manager?"farm":"assigned"} orders</h2>
      {orders.map(o=><article key={o.id}>
        <strong>{o.order_number} · {o.status}</strong>
        <p>{o.customer_name} · {o.phone}<br/>{o.address}, {o.city} {o.pincode}</p>
        {o.items.map((line,i)=><div key={i}>{line.name || line.title} × {line.quantity || line.qty}</div>)}
        {manager ? <form onSubmit={e=>{e.preventDefault();void save("orders/"+o.id,Object.fromEntries(new FormData(e.currentTarget)))}}>
          <label>Status<select name="status" defaultValue={o.status}>{["new","confirmed","processing","shipped","completed","cancelled"].map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Courier<input name="courier_name" defaultValue={o.courier_name}/></label>
          <label>Tracking number<input name="tracking_number" defaultValue={o.tracking_number}/></label>
          <button>Update order</button>
        </form> : next[o.status] && <button onClick={()=>save("orders/"+o.id,{status:next[o.status]})}>Mark {next[o.status]}</button>}
      </article>)}</>}
    {manager && tab==="Inventory" && <><h2>{products.length} assigned products</h2>
      {products.map(p=><article key={p.id}><form onSubmit={e=>{
        e.preventDefault();const data=new FormData(e.currentTarget);
        const rates=p.mango_ranges?.map((r,i)=>({...r,price:data.get("rate"+i)?Number(data.get("rate"+i)):null}));
        void save("products/"+p.slug,{name:data.get("name"),stock_quantity:Number(data.get("stock")),is_active:data.has("active"),
          ...(user.pricing ? rates ? {mango_ranges:rates} : {price:data.get("price")} : {})});
      }}>
        <label>Product<input name="name" defaultValue={p.name} required/></label>
        <label>Stock<input type="number" required min="0" name="stock" defaultValue={p.stock_quantity}/></label>
        <label><input name="active" type="checkbox" defaultChecked={p.is_active}/> Available</label>
        {user.pricing && (p.mango_ranges ? p.mango_ranges.map((r,i)=><label key={i}>{r.low}–{r.high} g · ₹ per 12
          <input name={"rate"+i} type="number" min="0.01" step="0.01" defaultValue={r.price ?? ""}/></label>) :
          <label>Price ₹<input name="price" type="number" min="0.01" step="0.01" required defaultValue={p.price}/></label>)}
        <button>Save product</button>
      </form></article>)}</>}
    {manager && tab==="Enquiries" && <><h2>{enquiries.length} customer enquiries</h2>
      {enquiries.map(q=><article key={q.id}><strong>{q.name} · {q.phone} {q.email}</strong><p>{q.subject} {q.message}</p>
        <form onSubmit={e=>{e.preventDefault();void save("enquiries/"+q.id,Object.fromEntries(new FormData(e.currentTarget)))}}>
          <label>Status<select name="status" defaultValue={q.status}>{["new","in_progress","resolved"].map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Internal notes<textarea name="notes" defaultValue={q.notes}/></label><button>Save enquiry</button>
        </form></article>)}</>}
  </div></main>;
}
