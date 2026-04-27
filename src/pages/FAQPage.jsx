import { useState } from "react";
import { useT } from "../i18n/translations";

export default function FAQPage({ language = "en" }) {
  const t = useT(language);
  const [activeIndex, setActiveIndex] = useState(null);
  const ui = {
    pageHeaderBg: "linear-gradient(135deg, var(--hero-grad-1), var(--hero-grad-2) 55%, var(--hero-grad-3))",
    sectionTitle: "var(--navy)",
    mutedText: "var(--text-muted)",
    surface: "var(--surface)",
    surface2: "var(--surface-2)",
    border: "1px solid var(--border)",
    primary: "var(--green)",
    primaryGradient: "linear-gradient(135deg, var(--green), var(--green-dark))",
  };

  const toggle = (i) => setActiveIndex(activeIndex === i ? null : i);

  return (
    <div className="static-page faq-page">
      <div
        className="page-header"
        style={{
          background: ui.pageHeaderBg,
          padding: "80px 20px",
          textAlign: "center",
          marginBottom: "60px",
          borderBottom: ui.border,
        }}
      >
        <h1 style={{ fontSize: "3rem", fontWeight: 800, color: ui.sectionTitle, marginBottom: "15px" }}>{t.faq.title}</h1>
        <p style={{ color: ui.mutedText, fontSize: "1.1rem" }}>Everything you need to know about Prime Basket.</p>
      </div>

      <div className="container" style={{ maxWidth: "800px", margin: "0 auto", padding: "0 20px 80px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {t.faq.questions.map((item, i) => (
            <div
              key={i}
              style={{
                background: ui.surface,
                borderRadius: "16px",
                border: ui.border,
                overflow: "hidden",
                boxShadow: activeIndex === i ? "0 10px 25px rgba(15,23,42,0.08)" : "none",
                transition: "all 0.3s",
              }}
            >
              <div
                onClick={() => toggle(i)}
                style={{
                  padding: "24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  background: activeIndex === i ? ui.surface2 : ui.surface,
                }}
              >
                <h3 style={{ fontSize: "1.1rem", color: ui.sectionTitle, margin: 0, fontWeight: 700 }}>{item.q}</h3>
                <i className={`fas fa-chevron-${activeIndex === i ? "up" : "down"}`} style={{ color: ui.primary }}></i>
              </div>

              <div style={{ maxHeight: activeIndex === i ? "500px" : "0", overflow: "hidden", transition: "max-height 0.3s ease-out" }}>
                <div style={{ padding: "0 24px 24px", color: ui.mutedText, lineHeight: 1.7 }}>{item.a}</div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: "60px",
            padding: "40px",
            background: ui.primaryGradient,
            borderRadius: "24px",
            textAlign: "center",
            color: "white",
          }}
        >
          <h2 style={{ marginBottom: "10px" }}>Still have questions?</h2>
          <p style={{ opacity: 0.86, marginBottom: "25px" }}>We're here to help you 24/7. Reach out to our support team.</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap" }}>
            <button
              style={{
                padding: "12px 30px",
                borderRadius: "10px",
                border: "none",
                background: "rgba(255,255,255,0.96)",
                color: "var(--green)",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Contact Support
            </button>
            <button
              style={{
                padding: "12px 30px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.3)",
                background: "transparent",
                color: "white",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Help Center
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
