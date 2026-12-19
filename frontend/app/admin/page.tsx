"use client";

import { useEffect, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { Eye, EyeOff, LockKeyhole, ArrowRight } from "lucide-react";
import { portal, type Identity } from "@/lib/portal";
import { Operations } from "./Workspace";
import styles from "./portal.module.css";

const Owner = dynamic(() => import("./Owner"), {ssr:false});
type Mode = "login"|"forgot"|"reset";

export default function Portal() {
  const [user,setUser] = useState<Identity|null>();
  const [mode,setMode] = useState<Mode>("login");
  const [reset,setReset] = useState({uid:"",token:""});
  const [show,toggle] = useState(false);
  const [notice,tell] = useState("");
  const [busy,setBusy] = useState(false);

  useEffect(()=>{
    for (const storage of [localStorage,sessionStorage]) {
      storage.removeItem("shivsamarth_admin_token");
      storage.removeItem("shivsamarth_admin_user");
    }
    const fragment = location.hash.match(/^#reset=(\d+)\.([a-z0-9-]+)$/);
    if (fragment) {
      setReset({uid:fragment[1],token:fragment[2]});
      setMode("reset");
      history.replaceState(null,"","/admin");
    }
    let alive = true;
    async function check() {
      try {
        const result = await portal<Identity>("admin/session");
        if(alive) setUser(result.authenticated ? result : null);
      } catch {
        if(alive) { setUser(null);tell("Unable to verify your session. Refresh to retry."); }
      }
    }
    void check();
    const timer = setInterval(check,60000);
    window.addEventListener("portal-check",check);
    window.addEventListener("pageshow",check);
    return ()=>{alive=false;clearInterval(timer);window.removeEventListener("portal-check",check);window.removeEventListener("pageshow",check)};
  },[]);

  async function logout() {
    try {await portal("admin/logout",{});location.replace("/admin");}
    catch {tell("Sign out failed. Check your connection and try again.");}
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget, values=new FormData(form);
    tell("");setBusy(true);
    try {
      if(mode==="login"){
        const data=await portal<Identity>("admin/login",{email:values.get("email"),password:values.get("password"),remember:values.has("remember")});
        setUser(data);toggle(false);
      } else if(mode==="forgot"){
        await portal("admin/forgot",{email:values.get("email")});
        tell("If this email belongs to an active team account, a reset link will be sent. It expires in 30 minutes.");
      } else {
        await portal("admin/reset",{...reset,password:values.get("password")});
        form.reset();setMode("login");setUser(null);toggle(false);tell("Password updated. Sign in with your new password.");
        await portal("admin/session");
      }
    } catch(error){tell(error instanceof Error?error.message:"Unable to connect.")}
    finally{setBusy(false)}
  }

  if(user===undefined) return <main className={styles.login}>Checking your session…</main>;
  if(user && mode!=="reset") return <div lang="en">
    {notice && <p role="alert">{notice}</p>}
    {user.role==="OWNER" ? <Owner adminUser={user} handleLogout={logout}/> :
      <Operations key={user.username+user.role} user={user} logout={logout}/>}
  </div>;
  return <main lang="en" className={styles.login}>
    <form onSubmit={submit} key={mode}>
      <img alt="Shiv Samarth Hapus" src="/images/brand-intro/shiv-samarth.svg"/>
      <small><LockKeyhole size={15}/> PRIVATE FARM PORTAL</small>
      <h1>{mode==="login"?"Team sign in":mode==="forgot"?"Reset password":"Set your password"}</h1>
      <p>{mode==="login"?"For the owner and authorized farm team.":mode==="forgot"?"Enter your team email to request a secure link.":"Use at least 12 characters."}</p>
      {mode!=="reset" && <label>{mode==="login"?"Email or username":"Email address"}
        <input id="dashboard-username" name="email" type={mode==="forgot"?"email":"text"} autoComplete="username" required/>
      </label>}
      {mode!=="forgot" && <label>{mode==="login"?"Password":"New password"}
        <span className={styles.password}><input id="dashboard-password" name="password" type={show?"text":"password"} required
          minLength={mode==="reset"?12:1} autoComplete={mode==="login"?"current-password":"new-password"}/>
        <button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>toggle(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></span>
      </label>}
      <div className={styles.row}>
        {mode==="login" && <label><input type="checkbox" name="remember"/> Remember for 7 days</label>}
        <button type="button" onClick={()=>{setMode(mode==="login"?"forgot":"login");tell("");toggle(false)}}>{mode==="login"?"Forgot password?":"Back to sign in"}</button>
      </div>
      {notice && <p role="alert">{notice}</p>}
      <button type="submit" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":mode==="forgot"?"Send reset link":"Save password"} <ArrowRight size={18}/></button>
    </form>
  </main>;
}
