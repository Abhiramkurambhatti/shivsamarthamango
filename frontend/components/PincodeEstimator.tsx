"use client";

import { session } from "@/lib/browserStorage";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { MapPin, Truck } from "lucide-react";
import { API_URL } from "@/lib/config";
import { useStore } from "./StoreProvider";

type LookupStatus = "idle" | "checking" | "invalid" | "available" | "unavailable" | "error";

const quickPincodes = [
  { code: "411038", en: "Pune", mr: "पुणे" },
  { code: "400001", en: "Mumbai", mr: "मुंबई" },
  { code: "400601", en: "Thane", mr: "ठाणे" },
  { code: "422001", en: "Nashik", mr: "नाशिक" },
  { code: "416613", en: "Devgad", mr: "देवगड" },
];

const messages = {
  checking: ["Checking delivery availability…", "डिलिव्हरी उपलब्धता तपासत आहोत…"],
  invalid: ["Enter a valid six-digit Indian PIN code.", "भारताचा वैध सहा अंकी पिनकोड टाका."],
  available: ["Delivery is available to this PIN code.", "या पिनकोडवर डिलिव्हरी उपलब्ध आहे."],
  unavailable: ["Delivery is unavailable for this PIN. We deliver across Maharashtra.", "या पिनकोडवर डिलिव्हरी उपलब्ध नाही. आम्ही संपूर्ण महाराष्ट्रात डिलिव्हरी करतो."],
  error: ["We couldn’t check delivery right now. Please try again.", "सध्या डिलिव्हरी तपासता आली नाही. पुन्हा प्रयत्न करा."],
};

export default function PincodeEstimator({onAvailable}: {onAvailable?: (pin:string)=>void} = {}) {
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<LookupStatus>("idle");
  const request = useRef<AbortController | null>(null);
  const inputId = useId();
  const isMr = useStore().lang === "mr";

  useEffect(() => {setPincode(session.getItem("delivery-pin") || "");}, []);

  async function checkPincode(value: string) {
    request.current?.abort();
    const code = value.trim().replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));
    setPincode(code);

    if (!/^[1-9][0-9]{5}$/.test(code)) {
      setStatus("invalid");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setStatus("checking");

    try {
      const response = await fetch(`${API_URL}/delivery/availability/?pincode=${code}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Delivery lookup failed");
      const result = await response.json();
      if (controller.signal.aborted) return;

      const availability = result.status;
      if (availability === "available") {
        session.setItem("delivery-pin",code);
        onAvailable?.(code);
      }
      setStatus(
        availability === "available" || availability === "unavailable"
          ? availability
          : "error"
      );
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void checkPincode(pincode);
  }

  return (
    <div className="delivery-check">
      <h2><Truck size={19} aria-hidden="true" /> {isMr ? "डिलिव्हरी उपलब्धता तपासा" : "Check Delivery Availability"}</h2>
      <form className="delivery-check-form" onSubmit={submit}>
        <label htmlFor={inputId}>{isMr ? "डिलिव्हरीचा पिनकोड" : "Delivery PIN code"}</label>
        <div className="delivery-check-input">
          <MapPin size={16} aria-hidden="true" />
          <input
            id={inputId}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder={isMr ? "उदा. 411038" : "e.g. 411038"}
            aria-invalid={status === "invalid"}
            aria-describedby={`${inputId}-result`}
            value={pincode}
            onChange={(event) => {
              request.current?.abort();
              setPincode(event.target.value);
              setStatus("idle");
            }}
          />
        </div>
        <button className="delivery-check-submit" type="submit" disabled={status === "checking"}>
          {isMr ? "तपासा" : "Check PIN code"}
        </button>
      </form>
      <div className="delivery-check-examples">
        {quickPincodes.map((item) => (
          <button key={item.code} type="button" onClick={() => void checkPincode(item.code)}>
            {isMr ? item.mr : item.en}
          </button>
        ))}
      </div>
      <div id={`${inputId}-result`} role="status" className="delivery-check-result" data-status={status}>
        {status !== "idle" && <p>{messages[status][isMr ? 1 : 0]}</p>}
      </div>
    </div>
  );
}
