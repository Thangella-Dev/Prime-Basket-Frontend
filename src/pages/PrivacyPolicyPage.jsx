import { useT } from "../i18n/translations";

export default function PrivacyPolicyPage({ language = "en" }) {
  const t = useT(language);
  const ui = {
    pageHeaderBg: "linear-gradient(135deg, var(--hero-grad-1), var(--hero-grad-2) 55%, var(--hero-grad-3))",
    sectionTitle: "var(--navy)",
    bodyText: "var(--text-soft)",
    mutedText: "var(--text-muted)",
    surface: "var(--surface)",
    border: "1px solid var(--border)",
  };

  const sectionStyle = {
    marginBottom: "24px",
    background: ui.surface,
    border: ui.border,
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 18px 32px rgba(15,23,42,0.05)",
  };

  return (
    <div className="static-page privacy-page">
      <div
        className="page-header"
        style={{
          background: ui.pageHeaderBg,
          padding: "60px 20px",
          textAlign: "center",
          borderBottom: ui.border,
          marginBottom: "40px",
        }}
      >
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: ui.sectionTitle, marginBottom: "10px" }}>{t.privacy.title}</h1>
        <p style={{ color: ui.mutedText }}>{t.privacy.lastUpdated}</p>
      </div>

      <div className="container" style={{ maxWidth: "900px", margin: "0 auto", padding: "0 20px 80px" }}>
        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>1. {t.privacy.introduction}</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>{t.privacy.introDesc}</p>
        </section>

        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>2. {t.privacy.dataCollection}</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>{t.privacy.dataDesc}</p>
        </section>

        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>3. {t.privacy.usage}</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>{t.privacy.usageDesc}</p>
        </section>

        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>4. {t.privacy.security}</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>{t.privacy.securityDesc}</p>
        </section>

        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>5. Cookies</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>
            We use cookies to improve your browsing experience and analyze our traffic. By continuing to use our site, you consent to our use of cookies.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={{ fontSize: "1.5rem", color: ui.sectionTitle, marginBottom: "16px" }}>6. Contact</h2>
          <p style={{ color: ui.bodyText, lineHeight: 1.8 }}>
            If you have any questions about this Privacy Policy, please contact us at privacy@primebasket.com.
          </p>
        </section>
      </div>
    </div>
  );
}
