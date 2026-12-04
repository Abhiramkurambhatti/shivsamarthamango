"use client";

import { useRef } from "react";
import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useStore } from "./StoreProvider";

export default function CartDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { cart, count, total, lang } = useStore();
  const mr = lang === "mr";
  const money = (value: number) => "₹" + value.toLocaleString("en-IN");
  const close = () => dialog.current?.close();

  return <>
    <button className="iconbtn basket-trigger" aria-haspopup="dialog" aria-label={mr ? `टोपली, ${count} वस्तू` : `Cart, ${count} items`} onClick={() => dialog.current?.showModal()}>
      <ShoppingBag size={16}/><span key={count}>{count}</span>
    </button>
    <dialog ref={dialog} className="basket-panel" aria-labelledby="basket-heading" onClick={event => { if (event.target === dialog.current) close(); }}>
      <div className="basket-sheet">
        <header><h2 id="basket-heading">{mr ? "तुमची टोपली" : "Your basket"}</h2><button className="iconbtn" aria-label={mr ? "बंद करा" : "Close basket"} onClick={close}><X size={20}/></button></header>
        {cart.length ? <>
          <ul>{cart.map(item => <li key={item.cartKey}><div><strong>{item.name}</strong><small>{item.unitLabel || item.unit} × {item.qty}</small></div><b>{money(item.price * item.qty)}</b></li>)}</ul>
          <p><strong>{mr ? "एकूण" : "Subtotal"}</strong><b>{money(total)}</b></p>
          <Link className="btn" href="/checkout" onClick={close}>{mr ? "ऑर्डर पुढे न्या" : "Continue to checkout"}</Link>
          <Link href="/cart" onClick={close}>{mr ? "टोपलीत बदल करा" : "Edit basket"}</Link>
        </> : <><p>{mr ? "तुमची टोपली रिकामी आहे." : "Your basket is empty."}</p><Link className="btn" href="/shop" onClick={close}>{mr ? "आंबे निवडा" : "Choose mangoes"}</Link></>}
      </div>
    </dialog>
  </>;
}
