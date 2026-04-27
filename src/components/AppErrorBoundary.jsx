import React from "react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Prime Basket runtime error:", error, errorInfo);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: "linear-gradient(180deg, #fbfcff 0%, #f6f8fc 100%)",
          color: "#162033",
          fontFamily: "Manrope, sans-serif",
        }}
      >
        <div
          style={{
            width: "min(100%, 720px)",
            background: "rgba(255,255,255,0.98)",
            border: "1px solid rgba(148,163,184,0.18)",
            borderRadius: "28px",
            boxShadow: "0 24px 50px rgba(15,23,42,0.08)",
            padding: "32px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(236,91,116,0.12)",
              color: "#ec5b74",
              fontSize: "22px",
              marginBottom: "18px",
            }}
          >
            !
          </div>
          <h1 style={{ margin: 0, fontSize: "1.8rem", lineHeight: 1.1 }}>The app hit a startup problem</h1>
          <p style={{ margin: "12px 0 0", color: "#5e6a7f", lineHeight: 1.7 }}>
            Prime Basket could not finish loading in this browser session. Try refreshing once. If it still fails,
            open DevTools and check the Console for the exact runtime error.
          </p>
          {this.state.error?.message && (
            <pre
              style={{
                margin: "18px 0 0",
                padding: "16px",
                borderRadius: "18px",
                background: "#f8fafc",
                color: "#0f172a",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                fontSize: "0.86rem",
              }}
            >
              {this.state.error.message}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
