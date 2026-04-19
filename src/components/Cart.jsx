import React from "react";
import { useStore } from "../context/StoreContext";

export default function Cart() {
  const { cart, updateCartQty, removeFromCart, clearCart } = useStore();

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div style={pageCardStyle}>
      <div style={headerBlockStyle}>
        <h2 style={pageTitleStyle}>Cart</h2>
        <p style={pageSubtitleStyle}>
          Review selected items before checkout.
        </p>
      </div>

      <div style={summaryBadgeStyle}>
        Total items in cart: {totalItems}
      </div>

      {cart.length === 0 ? (
        <div style={emptyStateStyle}>Your cart is empty.</div>
      ) : (
        <>
          <div style={listStyle}>
            {cart.map((item) => (
              <div key={item.id} style={itemCardStyle}>
                <div style={itemHeaderStyle}>
                  <div>
                    <h3 style={itemTitleStyle}>{item.name || "Unnamed Item"}</h3>
                    <div style={itemMetaStyle}>SKU: {item.sku || "-"}</div>
                    <div style={itemMetaStyle}>Category: {item.category || "-"}</div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={removeButtonStyle}
                  >
                    Remove
                  </button>
                </div>

                <div style={qtyRowStyle}>
                  <label style={labelStyle}>Quantity</label>

                  <div style={qtyControlStyle}>
                    <button
                      onClick={() => updateCartQty(item.id, Math.max(0, item.qty - 1))}
                      style={qtyButtonStyle}
                    >
                      -
                    </button>

                    <input
                      type="number"
                      min="0"
                      value={item.qty}
                      onChange={(e) => updateCartQty(item.id, Number(e.target.value))}
                      style={qtyInputStyle}
                    />

                    <button
                      onClick={() => updateCartQty(item.id, item.qty + 1)}
                      style={qtyButtonStyle}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={footerActionsStyle}>
            <button onClick={clearCart} style={secondaryButtonStyle}>
              Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const pageCardStyle = {
  background: "#ffffff",
  color: "#111827",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

const headerBlockStyle = {
  marginBottom: "22px",
};

const pageTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "34px",
  lineHeight: 1.1,
  color: "#111827",
};

const pageSubtitleStyle = {
  margin: 0,
  color: "#4b5563",
  fontSize: "16px",
};

const summaryBadgeStyle = {
  display: "inline-block",
  marginBottom: "20px",
  padding: "12px 14px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "12px",
  color: "#1d4ed8",
  fontWeight: 700,
};

const listStyle = {
  display: "grid",
  gap: "16px",
};

const itemCardStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "18px",
};

const itemHeaderStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  gap: "12px",
  marginBottom: "14px",
};

const itemTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "22px",
  lineHeight: 1.2,
  color: "#111827",
};

const itemMetaStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginTop: "4px",
};

const qtyRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "14px",
};

const labelStyle = {
  fontWeight: 700,
  color: "#111827",
};

const qtyControlStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const qtyButtonStyle = {
  width: "40px",
  height: "40px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#111827",
  fontWeight: 800,
  fontSize: "18px",
  cursor: "pointer",
};

const qtyInputStyle = {
  width: "90px",
  padding: "10px 12px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  textAlign: "center",
  background: "#ffffff",
  color: "#111827",
};

const removeButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButtonStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#6b7280",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const footerActionsStyle = {
  marginTop: "20px",
};

const emptyStateStyle = {
  color: "#6b7280",
  background: "#ffffff",
  border: "1px dashed #d1d5db",
  borderRadius: "12px",
  padding: "18px",
};