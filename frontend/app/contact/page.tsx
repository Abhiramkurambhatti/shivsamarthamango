"use client";

import { useState } from "react";
import { API_URL, whatsappUrl, INSTAGRAM_URL, FACEBOOK_URL } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { translations, Language } from "@/lib/translations";
import { MapPin, Phone, Mail, Send, Instagram, Facebook } from "lucide-react";

export default function ContactPage() {
  const s = useStore();
  const lang = (s.lang === "mr" ? "mr" : "en") as Language;
  const t = translations[lang];
  const isMr = lang === "mr";

  const [f, setF] = useState({ name: "", phone: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState(false);

  const change = (e: any) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setErr(false);
    try {
      const r = await fetch(`${API_URL}/enquiries/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      if (!r.ok) throw 0;
      setMsg(t.contact.success);
      setF({ name: "", phone: "", email: "", message: "" });
    } catch {
      setErr(true);
      setMsg(t.contact.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ paddingBottom: 60 }}>
      <div className="page-title" style={{ textAlign: "center", maxWidth: 800, margin: "0 auto" }}>
        <div className="eyebrow">{t.contact.eyebrow}</div>
        <h1 style={{ fontSize: "clamp(32px, 4.5vw, 48px)", margin: "10px 0 16px", color: "var(--green)" }}>
          {t.contact.title}
        </h1>
      </div>

      <div className="story-grid" style={{ marginTop: 30 }}>


        <div className="content-card">
          <h2 className="serif" style={{ fontSize: 24, color: "var(--green)", margin: "0 0 16px" }}>
            {t.contact.visitTitle}
          </h2>

          <div style={{ lineHeight: 1.8, fontSize: 14 }}>
            <p style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 14 }}>
              <MapPin size={20} color="var(--gold)" style={{ flexShrink: 0, marginTop: 4 }} />
              <span style={{ whiteSpace: "pre-line" }}>{t.contact.address}</span>
            </p>

            <p style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14 }}>
              <Phone size={18} color="var(--gold)" />
              <span>
                <strong>{t.contact.phoneLabel}</strong>{" "}
                <a href="tel:+919552050093" style={{ color: "var(--green)", fontWeight: 700 }}>
                  +91 95520 50093
                </a>
              </span>
            </p>

            <p style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14 }}>
              <Mail size={18} color="var(--gold)" />
              <span>
                <strong>{t.contact.emailLabel}</strong>{" "}
                <a href="mailto:shivsamartha@gmail.com" style={{ color: "var(--green)", fontWeight: 700 }}>
                  shivsamartha@gmail.com
                </a>
              </span>
            </p>

            <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
              <a
                className="btn"
                style={{ background: "#1c9b58", width: "100%", justifyContent: "center" }}
                href={whatsappUrl(
                  isMr
                    ? "नमस्कार, मला शिवसमर्थ देवगड हापूस आंब्याविषयी विचारणा करायची आहे."
                    : "Namaskar, I would like to enquire about ordering Shiv Samarth Devgad Alphonso mangoes."
                )}
                target="_blank"
                rel="noreferrer"
              >
                💬 {isMr ? "व्हॉट्सॲपवर त्वरित संपर्क" : "Direct WhatsApp Order"}
              </a>
            </div>

            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px dashed var(--line)" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginBottom: 10 }}>
                {isMr ? "आमच्या सोशल मीडियावर फॉलो करा:" : "Follow Us on Social Media:"}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  title="Follow Shiv Samarth Devgad Hapus on Instagram"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 13,
                    textDecoration: "none",
                    boxShadow: "0 4px 12px rgba(225, 48, 108, 0.2)",
                  }}
                >
                  <Instagram size={16} /> Instagram
                </a>
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noreferrer"
                  title="Follow Shiv Samarth Devgad Hapus on Facebook"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: "#1877F2",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 13,
                    textDecoration: "none",
                    boxShadow: "0 4px 12px rgba(24, 119, 242, 0.2)",
                  }}
                >
                  <Facebook size={16} /> Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
        <form className="content-card" onSubmit={submit}>
          <h2 className="serif">{isMr ? "संदेश पाठवा" : "Send an enquiry"}</h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="contact-name">{t.contact.name} *</label>
              <input id="contact-name" name="name" value={f.name} onChange={change} required placeholder={isMr ? "उदा. सचिन पवार" : "e.g. Rahul Patil"} />
            </div>
            <div className="field">
              <label htmlFor="contact-phone">{t.contact.phone} *</label>
              <input id="contact-phone" name="phone" value={f.phone} onChange={change} required placeholder="+91 98000 00000" />
            </div>
            <div className="field full">
              <label htmlFor="contact-email">{t.contact.email}</label>
              <input id="contact-email" name="email" type="email" value={f.email} onChange={change} placeholder="name@example.com" />
            </div>
            <div className="field full">
              <label htmlFor="contact-message">{t.contact.message} *</label>
              <textarea
                id="contact-message" name="message"
                rows={5}
                value={f.message}
                onChange={change}
                required
                placeholder={isMr ? "उदा. मला ३ पेट्या देवगड हापूस पुण्यात मागवायच्या आहेत." : "e.g. I would like to order 3 petis of Alphonso mangoes to Pune."}
              />
            </div>
          </div>

          <button className="btn gold" style={{ marginTop: 18 }} disabled={loading}>
            <Send size={16} /> {loading ? t.contact.sending : t.contact.sendBtn}
          </button>

          {msg && (
            <p role="status" className="notice" style={{ marginTop: 16, borderColor: err ? "red" : "var(--green)", color: "var(--ink)" }}>
              {msg}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
