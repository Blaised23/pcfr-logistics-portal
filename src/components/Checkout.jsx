import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";
import stationsData from "../data/stations.json";

export default function Checkout({ onOrderSubmitted }) {
  const { cart, submitOrder, clearCart } = useStore();

  const [station, setStation] = useState("");
  const [requestedBy, setRequestedBy] = useState("");
  const [notes, setNotes] = useState("");

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const stationOptions = useMemo(() => {
    return (stationsData || []).map((stationOption, index) => {
      const stationNumber =
        stationOption.stationNumber ??
        stationOption.station_number ??
        stationOption.number ??
        stationOption.stationNo ??
        stationOption.station_no ??
        stationOption.id ??
        "";

      const stationName =
        stationOption.name ??
        stationOption.station ??
        stationOption.label ??
        stationOption.title ??
        "";

      let displayLabel = "";

      if (stationNumber && stationName) {
        displayLabel = `Station ${stationNumber} - ${stationName}`;
      } else if (stationNumber) {
        displayLabel = `Station ${stationNumber}`;
      } else if (stationName) {
        displayLabel = stationName;
      } else {
        displayLabel = `Station ${index + 1}`;
      }

      return {
        value: displayLabel,
        label: displayLabel,
      };
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!station) {
      alert("Please select a station.");
      return;
    }

    if (!requestedBy.trim()) {
      alert("Please enter who is requesting the order.");
      return;
    }

    submitOrder({
      station,
      requestedBy: requestedBy.trim(),
      notes: notes.trim(),
    });

    setStation("");
    setRequestedBy("");
    setNotes("");

    if (onOrderSubmitted) {
      onOrderSubmitted();
    }
  };

  return (
    <div style={pageCardStyle}>
      <div style={headerBlockStyle}>
        <h2 style={pageTitleStyle}>Checkout</h2>
        <p style={pageSubtitleStyle}>
          Review the cart, choose the station, and submit the order to logistics.
        </p>
      </div>

      <div style={layoutGridStyle}>
        <div style={panelStyle}>
          <h3 style={panelTitleStyle}>Order Summary</h3>

          <div style={summaryBadgeStyle}>Total items: {totalItems}</div>

          {cart.length === 0 ? (
            <div style={emptyStateStyle}>Your cart is empty.</div>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {cart.map((item) => (
                <div key={item.id} style={summaryRowStyle}>
                  <div style={summaryItemNameStyle}>{item.name}</div>
                  <div style={summaryItemMetaStyle}>
                    Qty: {item.qty}
                    {item.sku ? ` • SKU: ${item.sku}` : ""}
                    {item.category ? ` • Category: ${item.category}` : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitleStyle}>Order Details</h3>

          <form onSubmit={handleSubmit}>
            <div style={formGridStyle}>
              <div>
                <label style={labelStyle}>Station</label>
                <select
                  value={station}
                  onChange={(e) => setStation(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select a station</option>
                  {stationOptions.map((option, index) => (
                    <option key={`${option.value}_${index}`} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Requested By</label>
                <input
                  type="text"
                  value={requestedBy}
                  onChange={(e) => setRequestedBy(e.target.value)}
                  style={inputStyle}
                  placeholder="Enter name"
                />
              </div>

              <div>
                <label style={labelStyle}>Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={textareaStyle}
                  placeholder="Optional notes"
                />
              </div>
            </div>

            <div style={actionsStyle}>
              <button type="submit" style={primaryButtonStyle}>
                Submit Order
              </button>

              <button type="button" onClick={clearCart} style={secondaryButtonStyle}>
                Clear Cart
              </button>
            </div>
          </form>
        </div>
      </div>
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

const layoutGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  gap: "20px",
};

const panelStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "18px",
};

const panelTitleStyle = {
  margin: "0 0 14px 0",
  fontSize: "22px",
  color: "#111827",
};

const summaryBadgeStyle = {
  display: "inline-block",
  marginBottom: "16px",
  padding: "12px 14px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "12px",
  color: "#1d4ed8",
  fontWeight: 700,
};

const summaryRowStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "12px",
};

const summaryItemNameStyle = {
  fontWeight: 700,
  color: "#111827",
  marginBottom: "6px",
};

const summaryItemMetaStyle = {
  color: "#4b5563",
  fontSize: "14px",
};

const formGridStyle = {
  display: "grid",
  gap: "16px",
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

const textareaStyle = {
  ...inputStyle,
  minHeight: "120px",
  resize: "vertical",
};

const actionsStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  marginTop: "20px",
};

const primaryButtonStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#16a34a",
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

const emptyStateStyle = {
  color: "#6b7280",
  background: "#ffffff",
  border: "1px dashed #d1d5db",
  borderRadius: "12px",
  padding: "18px",
};