"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";

export default function NotFound(){
  const mr = useStore().lang === "mr";
  return <main className="container page-title">
    <h1>{mr ? "हे पृष्ठ सापडले नाही" : "Page not found"}</h1>
    <p className="muted">{mr ? "खरेदी सुरू ठेवण्यासाठी आंब्यांचे वाण पहा." : "Explore the mango varieties to continue shopping."}</p>
    <div className="actions"><Link className="btn gold" href="/shop">{mr ? "आंबे पहा" : "Shop mangoes"}</Link>
      <Link className="btn secondary" href="/">{mr ? "मुख्यपृष्ठ" : "Back to home"}</Link></div>
  </main>;
}
