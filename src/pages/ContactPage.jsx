import { useState } from "react";
import { useT } from "../i18n/translations";

export default function ContactPage({ language = "en", onGoHome }) {
  const t = useT(language);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle");
  const ui = {
    pageHeaderBg: "linear-gradient(135deg, var(--hero-grad-1), var(--hero-grad-2) 55%, var(--hero-grad-3))",
    sectionTitle: "var(--navy)",
    bodyText: "var(--text-soft)",
    mutedText: "var(--text-muted)",
    surface: "var(--surface)",
    surface2: "var(--surface-2)",
    surface3: "var(--surface-3)",
    border: "1px solid var(--border)",
    primary: "var(--green)",
    primaryGradient: "linear-gradient(135deg, var(--green), var(--green-dark))",
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("sending");
    setTimeout(() => {
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus("idle"), 5000);
    }, 1500);
  };

  const fieldStyle = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    outline: "none",
    background: ui.surface2,
    color: "var(--navy)",
  };

  return (
    <div className="static-page contact-page">
      <div
        className="page-header"
        style={{
          background: ui.pageHeaderBg,
          padding: "60px 20px",
          textAlign: "center",
          color: "var(--navy)",
          borderBottom: ui.border,
          marginBottom: "60px",
        }}
      >
        <h1 style={{ fontSize: "clamp(2rem, 6vw, 2.5rem)", fontWeight: 800, marginBottom: "10px" }}>{t.contact.title}</h1>
        <p style={{ opacity: 0.9, color: ui.mutedText }}>{t.contact.desc}</p>
      </div>

      <div
        className="container"
        style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px", display: "flex", gap: "60px", flexWrap: "wrap", marginBottom: "80px" }}
      >
        <div style={{ flex: "1 1 400px" }}>
          <h2 style={{ fontSize: "2rem", color: ui.sectionTitle, marginBottom: "30px" }}>{t.contact.getInTouch}</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
            {[
              ["fa-location-dot", t.footer.address, "KPHB, JNTU Road, Hyderabad - 500085"],
              ["fa-phone", t.footer.callUs, "+91 80085 50199"],
              ["fa-envelope", t.footer.email, "support@primebasket.com"],
              ["fa-clock", t.footer.hours, "10:00 – 18:00, Mon – Sat"],
            ].map(([icon, title, value]) => (
              <div key={title} style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
                <div
                  style={{
                    width: "50px",
                    height: "50px",
                    background: ui.surface3,
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    border: ui.border,
                  }}
                >
                  <i className={`fas ${icon}`} style={{ color: ui.primary }}></i>
                </div>
                <div>
                  <h4 style={{ margin: "0 0 5px", color: ui.sectionTitle }}>{title}</h4>
                  <p style={{ color: ui.mutedText, margin: 0 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "40px", height: "300px", background: ui.surface2, borderRadius: "20px", overflow: "hidden", border: ui.border }}>
            <iframe
              title="Google Map"
              width="100%"
              height="100%"
              frameBorder="0"
              style={{ border: 0 }}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.123456789!2d78.38!3d17.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDI4JzQ4LjAiTiA3OMKwMjInNDguMCJF!5e0!3m2!1sen!2sin!4v1234567890"
              allowFullScreen
            ></iframe>
          </div>
        </div>

        <div
          style={{
            flex: "1 1 500px",
            background: ui.surface,
            padding: "clamp(20px, 4vw, 40px)",
            borderRadius: "24px",
            boxShadow: "0 20px 50px rgba(15,23,42,0.08)",
            border: ui.border,
          }}
        >
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: ui.bodyText }}>{t.contact.form.name}</label>
                <input type="text" required placeholder="John Doe" style={fieldStyle} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: ui.bodyText }}>{t.contact.form.email}</label>
                <input type="email" required placeholder="john@example.com" style={fieldStyle} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: ui.bodyText }}>{t.contact.form.subject}</label>
              <input type="text" required placeholder="How can we help?" style={fieldStyle} value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
            </div>

            <div style={{ marginBottom: "30px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: ui.bodyText }}>{t.contact.form.message}</label>
              <textarea required rows="5" placeholder="Your message here..." style={{ ...fieldStyle, resize: "none" }} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}></textarea>
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              style={{
                width: "100%",
                background: ui.primaryGradient,
                color: "white",
                border: "none",
                borderRadius: "12px",
                padding: "16px",
                fontSize: "1.1rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
            >
              {status === "sending" ? t.contact.form.sending : t.contact.form.send}
            </button>

            {status === "success" && (
              <p style={{ marginTop: "20px", color: "#34d399", fontWeight: 600, textAlign: "center" }}>
                <i className="fas fa-check-circle"></i> {t.contact.form.success}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
