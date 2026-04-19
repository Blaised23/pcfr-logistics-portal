import React, { useMemo, useState } from "react";
import logo from "./assets/logo.png"; // 👈 ADD THIS
import Catalog from "./components/Catalog";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import Dashboard from "./components/Dashboard";
import Admin from "./components/Admin";
import Orders from "./components/Orders";
import LoginPanel from "./components/LoginPanel";
import { useStore } from "./context/StoreContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

function AppShell() {
  const [page, setPage] = useState("catalog");
  const { cart, orders } = useStore();
  const { currentUser, isLoggedIn, logout, hasRoleAccess } = useAuth();

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const pendingOrderCount = orders.filter((order) => order.status === "Pending").length;

  const protectedPages = useMemo(
    () => ({
      dashboard: ["logistics", "admin"],
      orders: ["logistics", "admin"],
      admin: ["admin"],
    }),
    []
  );

  const canAccessPage = (pageName) => {
    const requiredRoles = protectedPages[pageName] || [];
    return hasRoleAccess(requiredRoles);
  };

  const isProtectedPage = (pageName) => {
    return Object.keys(protectedPages).includes(pageName);
  };

  const renderPage = () => {
    if (isProtectedPage(page) && !canAccessPage(page)) {
      return <LoginPanel title="Login Required" />;
    }

    if (page === "catalog") return <Catalog />;
    if (page === "cart") return <Cart />;
    if (page === "checkout") {
      return (
        <Checkout
          onOrderSubmitted={() => {
            alert("Order submitted successfully.");
            if (canAccessPage("orders")) {
              setPage("orders");
            } else {
              setPage("catalog");
            }
          }}
        />
      );
    }
    if (page === "dashboard") return <Dashboard />;
    if (page === "orders") return <Orders />;
    if (page === "admin") return <Admin />;

    return <Catalog />;
  };

  return (
    <div style={appBackground}>
      <div style={container}>
        <header style={header}>
          <div style={headerTopRowStyle}>
            
            {/* 🔥 LOGO + TITLE */}
            <div style={logoRowStyle}>
              <img src={logo} alt="PCFR Logo" style={logoStyle} />
              <h1 style={title}>PCFR Logistics Portal</h1>
            </div>

            <div style={authBoxStyle}>
              {isLoggedIn ? (
                <>
                  <div style={authTextStyle}>
                    Logged in as <strong>{currentUser.label}</strong>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setPage("catalog");
                    }}
                    style={logoutButtonStyle}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div style={authTextStyle}>Not logged in</div>
              )}
            </div>
          </div>

          <div style={nav}>
            <NavButton
              label="Catalog"
              active={page === "catalog"}
              onClick={() => setPage("catalog")}
            />

            <NavButton
              label={`Cart (${cartCount})`}
              active={page === "cart"}
              onClick={() => setPage("cart")}
            />

            <NavButton
              label="Checkout"
              active={page === "checkout"}
              onClick={() => setPage("checkout")}
            />

            <NavButton
              label="Dashboard"
              active={page === "dashboard"}
              onClick={() => setPage("dashboard")}
              locked={!canAccessPage("dashboard")}
            />

            <NavButton
              label={`Orders (${pendingOrderCount})`}
              active={page === "orders"}
              onClick={() => setPage("orders")}
              locked={!canAccessPage("orders")}
            />

            <NavButton
              label="Admin"
              active={page === "admin"}
              onClick={() => setPage("admin")}
              locked={!canAccessPage("admin")}
            />
          </div>
        </header>

        <main style={main}>{renderPage()}</main>
      </div>
    </div>
  );
}

function NavButton({ label, active, onClick, locked = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 14px",
        borderRadius: "10px",
        border: active ? "1px solid #3b82f6" : "1px solid #334155",
        background: active ? "#2563eb" : "#1e293b",
        color: "#ffffff",
        fontWeight: 600,
        cursor: "pointer",
        opacity: locked ? 0.85 : 1,
      }}
    >
      {locked ? `🔒 ${label}` : label}
    </button>
  );
}

const appBackground = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #020617, #0f172a)",
};

const container = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "24px",
};

const header = {
  marginBottom: "24px",
};

const headerTopRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  marginBottom: "16px",
};

/* 🔥 NEW STYLES */
const logoRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
};

const logoStyle = {
  height: "45px",
  width: "auto",
};

const title = {
  color: "#e2e8f0",
  margin: 0,
};

const authBoxStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "12px",
  padding: "10px 12px",
};

const authTextStyle = {
  color: "#e2e8f0",
  fontSize: "14px",
};

const logoutButtonStyle = {
  padding: "8px 12px",
  borderRadius: "10px",
  border: "none",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const nav = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
};

const main = {
  marginTop: "20px",
};