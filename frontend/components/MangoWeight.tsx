import { useState } from "react";
import type { Product } from "@/lib/products";

export function useMangoWeight(p: Product, mr: boolean) {
  const [choice, choose] = useState("");
  if (p.category === "gift") {
    const units = p.available_units?.length ? p.available_units : ["box"];
    const unit = units.includes(choice) ? choice : units[0];
    const labels:Record<string,string> = {box:p.weight_kg+" kg", dozen:mr ? "१२ आंबे" : "12 mangoes", grams:"500 g", kg:"1 kg"};
    const label = labels[unit] || unit;
    const selector = <div className="fruit-grade"><div id="pack-options-title" tabIndex={-1}>
      {units.map(u => <button key={u} type="button" aria-pressed={unit === u} onClick={() => choose(u)}>{labels[u] || u}</button>)}
    </div></div>;
    return {selector, inquiry:"", askLabel:"", unit, fruitRange:undefined, currentPrice:Number(p.unit_prices?.[unit] || p.price),
      currentUnitLabel:label, orderLabel:label};
  }
  const options = (p.mango_ranges || []).filter(r => r.active).sort((a,b) => a.low-b.low)
    .map(r => ({range:r.low + "–" + r.high, price:r.price}));
  const priced = options.filter(r => r.price);
  const selected = options.find(r => r.range === choice) ??
    priced.reduce((best, r) => Number(r.price) < Number(best.price) ? r : best, priced[0]) ?? options[0];
  const fruitRange = selected?.range;
  const currentPrice = Number(selected?.price);
  const enabled = fruitRange && p.available_units?.includes("dozen");
  const currentUnitLabel = mr ? "१२ आंबे" : "12 mangoes";
  const orderLabel = currentUnitLabel + (mr ? " · प्रत्येकी " + fruitRange + " ग्रॅम" : " · " + fruitRange + " g each");
  const selector = enabled ? <div className="fruit-grade" role="group" aria-labelledby="pack-options-title">
    <strong id="pack-options-title" tabIndex={-1}>{mr ? "एका आंब्याचे अंदाजे वजन" : "Approximate weight per mango"}</strong>
    <p>{mr ? "दर १२ आंब्यांसाठी" : "Prices for 12 mangoes"}</p>
    <div className="grade-grid">{options.map(({range,price}) =>
      <button type="button" key={range} aria-pressed={range === fruitRange} onClick={() => choose(range)}>
        <span>{range}{mr ? " ग्रॅम" : " g"}</span>
        <small>{price ? "₹" + price.toLocaleString("en-IN") : mr ? "दर विचारा" : "Ask for price"}</small>
      </button>
    )}</div>
  </div> : null;
  const inquiry = currentPrice > 0 ? "" : mr
    ? `नमस्कार! ${p.name_mr || p.name} · ${orderLabel} यांचा दर आणि उपलब्धता कळवाल का?`
    : `Hello! Could you confirm the price and availability of ${p.name} · ${orderLabel}?`;
  const askLabel = mr ? "व्हॉट्सॲपवर दर विचारा" : "Ask for price on WhatsApp";
  return { selector, inquiry, askLabel, unit:"dozen", fruitRange, currentPrice, currentUnitLabel, orderLabel };
}
