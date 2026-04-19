import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function LoginPanel({ title = "Protected Access" }) {
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const result = login(username, password);

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    setErrorMessage("");
    setUsername("");
    setPassword("");
  };

  return (
    <div style={panelWrapStyle}>
      <div style={panelStyle}>
        <h2 style={titleStyle}>{title}</h2>
        <p style={subtitleStyle}>
          Log in to access Dashboard, Orders, and Admin sections.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              placeholder="Enter username"
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              placeholder="Enter password"
            />
          </div>

          {errorMessage ? <div style={errorStyle}>{errorMessage}</div> : null}

          <button type="submit" style={primaryButtonStyle}>
            Log In
          </button>
        </form>

        <div style={demoBoxStyle}>
          <div style={demoTitleStyle}>Demo Accounts</div>
          <div style={demoTextStyle}>Basic User: user / user</div>
          <div style={demoTextStyle}>Logistics: logistics / logistics</div>
          <div style={demoTextStyle}>Admin: admin / admin</div>
        </div>
      </div>
    </div>
  );
}

const panelWrapStyle = {
  display: "flex",
  justifyContent: "center",
};

const panelStyle = {
  width: "100%",
  maxWidth: "520px",
  background: "#ffffff",
  color: "#111827",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

const titleStyle = {
  margin: "0 0 8px 0",
  fontSize: "30px",
  color: "#111827",
};

const subtitleStyle = {
  margin: "0 0 20px 0",
  color: "#4b5563",
  fontSize: "15px",
};

const labelStyle = {
  display: "block",
  marginBottom: "6px",
  fontWeight: 700,
  color: "#111827",
};

const inputStyle = {
  width: "100%",
  padding: "11px 12px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  background: "#ffffff",
  color: "#111827",
  boxSizing: "border-box",
};

const primaryButtonStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const errorStyle = {
  background: "#fee2e2",
  border: "1px solid #fca5a5",
  color: "#b91c1c",
  borderRadius: "10px",
  padding: "10px 12px",
  fontWeight: 600,
};

const demoBoxStyle = {
  marginTop: "20px",
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "12px",
  padding: "14px",
};

const demoTitleStyle = {
  fontWeight: 800,
  color: "#111827",
  marginBottom: "8px",
};

const demoTextStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginTop: "4px",
};