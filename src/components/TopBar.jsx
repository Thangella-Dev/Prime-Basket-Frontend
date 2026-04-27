// src/components/TopBar.jsx
import { useT } from "../i18n/translations";

export default function TopBar({ 
  language = "en", 
  onLanguageChange
}) {
  const t = useT(language);

  const navigate = (page) => {
    window.dispatchEvent(new CustomEvent("footer-navigate", { detail: { page } }));
  };

  const LinkStyle = {
    color: "rgba(255,255,255,0.82)",
    fontSize: "12.5px",
    textDecoration: "none",
    fontWeight: 700,
    cursor: "pointer",
    transition: "color 0.2s",
    whiteSpace: "nowrap"
  };

  const SeparatorStyle = {
    color: "rgba(255,255,255,0.22)",
    margin: "0 8px",
    fontSize: "12px",
    userSelect: "none"
  };

  const sectionStyle = {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    flexShrink: 0
  };

  return (
    <div className="top-announcement-bar" style={{
      background: "linear-gradient(90deg, #0f172a 0%, #14213d 48%, #0f5bd7 100%)",
      padding: "8px 20px",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      width: "100%",
      boxSizing: "border-box"
    }}>
      <div className="bar-container" style={{
        maxWidth: "1400px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "20px",
        flexWrap: "nowrap"
      }}>
        {/* Left: Links */}
        <div className="left-links" style={sectionStyle}>
          <span style={LinkStyle} onClick={() => navigate("about")}>{t.topbar.aboutUs}</span>
          <span style={SeparatorStyle}>|</span>
          <span style={LinkStyle} onClick={() => navigate("login")}>{t.topbar.myAccount}</span>
          <span style={SeparatorStyle}>|</span>
          <span style={LinkStyle} onClick={() => navigate("wishlist")}>{t.topbar.wishlist}</span>
          <span style={SeparatorStyle}>|</span>
          <span style={LinkStyle} onClick={() => navigate("orders")}>{t.topbar.orderTracking}</span>
        </div>

        {/* Center: Secure Message */}
        <div className="center-message" style={{
          color: "#f8fafc",
          fontSize: "13px",
          fontWeight: 700,
          textAlign: "center",
          flex: 1,
          padding: "0 20px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis"
        }}>
          {t.topbar.secureMessage}
        </div>

        {/* Right: Selectors & Phone */}
        <div className="right-section" style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flexShrink: 0
        }}>
          <div className="phone" style={{ fontSize: "13px", color: "rgba(255,255,255,0.84)", whiteSpace: "nowrap" }}>
            {t.topbar.needHelp} <a href="tel:+180088550199" style={{ color: "#ffffff", fontWeight: 800, textDecoration: "none" }}>+180088550199</a>
          </div>
          <span className="separator" style={SeparatorStyle}>|</span>
          <div className="selectors" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <select
              className="lang-select"
              value={language}
              onChange={(e) => onLanguageChange && onLanguageChange(e.target.value)}
              style={{ border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.08)", fontSize: "13px", color: "#ffffff", cursor: "pointer", outline: "none", fontWeight: 700, borderRadius: "999px", padding: "4px 10px" }}
            >
              <option value="en">English</option>
              <option value="ke">Kenya (Swahili)</option>
            </select>
            <span className="separator" style={SeparatorStyle}>|</span>
            <select className="currency-select" style={{ border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.08)", fontSize: "13px", color: "#ffffff", cursor: "pointer", outline: "none", fontWeight: 700, borderRadius: "999px", padding: "4px 10px" }}>
              <option>{language === "ke" ? "KES" : "INR"}</option>
              <option>USD</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
