import { useState } from "react";
import "./PhoneLoginModal.css";
import { sendDemoPhoneOtp, verifyDemoPhoneOtp } from "../utils/demoPhoneAuth";
import { useT } from "../i18n/translations";
import { safeLocalSet } from "../utils/safeStorage";
import { fetchWithTimeout, parseJsonResponse } from "../utils/network";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "";
const ENABLE_DEMO_AUTH =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_AUTH === "true";
const AUTH_REQUEST_TIMEOUT_MS = 15000;

export default function PhoneAuthModal({
  isOpen,
  onClose,
  apiBaseUrl,
  onLoginSuccess,
  redirectPath,
  language = "en",
}) {
  const t = useT(language);
  const [step, setStep] = useState("PHONE");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [devOtp, setDevOtp] = useState("");

  const baseUrl = apiBaseUrl || API_BASE_URL;

  const requestJson = async (path, payload) => {
    const response = await fetchWithTimeout(
      `${baseUrl}${path}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      },
      AUTH_REQUEST_TIMEOUT_MS
    );
    const data = await parseJsonResponse(response);

    if (!response.ok) {
      throw new Error(data.message || data.error || `HTTP ${response.status}`);
    }

    return data;
  };

  const normalizePhone = (rawPhone) => {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
    if (String(rawPhone || "").startsWith("+") && digits.length >= 10) {
      return `+${digits}`;
    }
    return `+91${digits.slice(-10)}`;
  };

  const isValidIndianMobile = (rawPhone) => {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    const tenDigits = digits.length === 10 ? digits : digits.slice(-10);
    return /^([6-9]\d{9})$/.test(tenDigits);
  };

  const resetForm = () => {
    setStep("PHONE");
    setPhone("");
    setOtp("");
    setError("");
    setDevOtp("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const performSendOtp = async () => {
    setError("");
    setLoading(true);

    try {
      if (!isValidIndianMobile(phone)) {
        throw new Error(t.auth.invalidPhone);
      }

      const normalizedPhone = normalizePhone(phone);
      const data = await requestJson("/api/auth/send-phone-otp", {
          phone: normalizedPhone,
          purpose: "LOGIN",
      });

      if (data.devOtp || data.otp) {
        setDevOtp(data.devOtp || data.otp);
      }

      setPhone(normalizedPhone);
      setStep("OTP");
    } catch (err) {
      if (ENABLE_DEMO_AUTH && err instanceof TypeError && isValidIndianMobile(phone)) {
        try {
          const fallback = await sendDemoPhoneOtp({
            phone: normalizePhone(phone),
            purpose: "LOGIN",
          });
          setPhone(fallback.phone || normalizePhone(phone));
          setDevOtp(fallback.otp || "");
          setStep("OTP");
          setError("");
        } catch (fallbackErr) {
          setError(
            fallbackErr.message || t.auth.serverError,
          );
        }
      } else {
        setError(
          err instanceof TypeError
            ? "Phone OTP service is unavailable. Check your backend API configuration."
            : err.message || t.auth.serverError
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    await performSendOtp();
  };

  const handleResendOtp = async () => {
    await performSendOtp();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!/^\d{6}$/.test(otp.trim())) {
        throw new Error(t.auth.invalidOtp);
      }

      let data;
      try {
        data = await requestJson("/api/auth/verify-phone-otp", {
          phone: normalizePhone(phone),
          otp: otp.trim(),
        });
      } catch (networkErr) {
        if (ENABLE_DEMO_AUTH && networkErr instanceof TypeError) {
          data = await verifyDemoPhoneOtp({
            phone: normalizePhone(phone),
            otp: otp.trim(),
          });
          setDevOtp("");
        } else {
          throw networkErr;
        }
      }

      if (data?.user) {
        safeLocalSet("user", JSON.stringify(data.user));
      }
      if (data?.accessToken) {
        safeLocalSet("accessToken", data.accessToken);
      }
      if (data?.refreshToken) {
        safeLocalSet("refreshToken", data.refreshToken);
      }

      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(data);
      }

      if (redirectPath) {
        window.location.assign(redirectPath);
      }

      onClose();
      resetForm();
    } catch (err) {
      if (err instanceof TypeError) {
        setError(t.auth.serverError);
      } else {
        setError(err.message || t.auth.invalidOtp);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackToPhone = () => {
    setStep("PHONE");
    setOtp("");
    setError("");
    setDevOtp("");
  };

  if (!isOpen) return null;

  return (
    <div className="phone-login-overlay" onClick={handleClose}>
      <div className="phone-login-modal" onClick={(e) => e.stopPropagation()}>
        <div className="phone-login-video">
          <video autoPlay loop muted playsInline className="modal-video">
            <source src="/thelogovideo.mp4" type="video/mp4" />
          </video>
          <div className="video-overlay"></div>
        </div>

        <div className="phone-login-form-container">
          <button className="modal-close-btn" onClick={handleClose}>
            ×
          </button>

          <div className="phone-login-content">
            <h3>{step === "PHONE" ? t.auth.signIn : t.auth.verifyOtp}</h3>
            {step === "PHONE" && (
              <div className="phone-instruction">{t.auth.mobileNumber}</div>
            )}

            {error && <div className="error-message">{error}</div>}
            {ENABLE_DEMO_AUTH && devOtp && (
              <div className="dev-otp-display">
                <strong>OTP:</strong> {devOtp}
              </div>
            )}

            {step === "PHONE" ? (
              <form onSubmit={handleSendOtp}>
                <div className="form-group">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.auth.phonePlaceholder}
                    required
                    disabled={loading}
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? t.auth.sending : t.auth.sendOtp}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div className="otp-sent-message">
                  {t.auth.otpSentTo} <strong>{phone}</strong>
                </div>

                <div className="form-group">
                  <label>{t.auth.enterOtp}</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder={t.auth.otpPlaceholder}
                    maxLength="6"
                    required
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={loading || otp.length !== 6}
                >
                  {loading ? t.auth.verifying : t.auth.verifySignIn}
                </button>

                <div className="otp-actions">
                  <button
                    type="button"
                    className="link-btn"
                    onClick={handleBackToPhone}
                  >
                    ← {t.auth.changeNumber}
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={handleResendOtp}
                    disabled={loading}
                  >
                    {t.auth.resendOtp}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
