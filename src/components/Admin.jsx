import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";
import AdminInventoryManager from "./AdminInventoryManager";

export default function Admin() {
  const { items, orders, transactions, lowStockItems, overdrawnItems } = useStore();

  const [activeView, setActiveView] = useState("active");

  const activeItems = useMemo(
    () => items.filter((item) => item.active !== false),
    [items]
  );

  const inactiveItems = useMemo(
    () => items.filter((item) => item.active === false),
    [items]
  );

  const pendingOrders = useMemo(
    () => orders.filter((order) => order.status === "Pending"),
    [orders]
  );

  const exportInventoryCsv = () => {
    const headers = [
      "Item ID",
      "Name",
      "SKU",
      "Category",
      "Stock",
      "Unit",
      "Location",
      "Description",
      "Status",
    ];

    const rows = items.map((item) => [
      item.id,
      item.name || "",
      item.sku || "",
      item.category || "",
      item.stock ?? 0,
      item.unit || "",
      item.location || "",
      item.description || "",
      item.active === false ? "Inactive" : "Active",
    ]);

    downloadCsv("pcfr_inventory_export.csv", [headers, ...rows]);
  };

  const exportTransactionsCsv = () => {
    const headers = [
      "Transaction ID",
      "Timestamp",
      "Type",
      "Item ID",
      "Item Name",
      "Quantity",
      "Reason",
      "Station",
      "Requested By",
      "Notes",
    ];

    const rows = transactions.map((txn) => [
      txn.id,
      txn.timestamp,
      txn.type,
      txn.itemId || "",
      txn.itemName || "",
      txn.qty ?? 0,
      txn.reason || "",
      txn.station || "",
      txn.requestedBy || "",
      txn.notes || "",
    ]);

    downloadCsv("pcfr_transactions_export.csv", [headers, ...rows]);
  };

  return (
    <div style={pageCardStyle}>
      <div style={headerRowStyle}>
        <div>
          <h2 style={pageTitleStyle}>Admin Dashboard</h2>
          <p style={pageSubtitleStyle}>
            Manage inventory, review activity, and export reports for Polk One.
          </p>
        </div>

        <div style={exportButtonsWrapStyle}>
          <button onClick={exportInventoryCsv} style={primaryButtonStyle}>
            Export Inventory CSV
          </button>
          <button onClick={exportTransactionsCsv} style={secondaryButtonStyle}>
            Export Transactions CSV
          </button>
        </div>
      </div>

      <div style={statsGridStyle}>
        <FilterCard
          title="Active Items"
          value={activeItems.length}
          active={activeView === "active"}
          onClick={() => setActiveView("active")}
        />

        <FilterCard
          title="Inactive Items"
          value={inactiveItems.length}
          active={activeView === "inactive"}
          onClick={() => setActiveView("inactive")}
        />

        <FilterCard
          title="Pending Orders"
          value={pendingOrders.length}
          active={activeView === "pending"}
          onClick={() => setActiveView("pending")}
        />

        <FilterCard
          title="Low Stock Items"
          value={lowStockItems.length}
          active={activeView === "lowstock"}
          onClick={() => setActiveView("lowstock")}
        />

        <FilterCard
          title="Overdrawn Items"
          value={overdrawnItems.length}
          active={activeView === "overdrawn"}
          onClick={() => setActiveView("overdrawn")}
        />

        <FilterCard
          title="Transactions"
          value={transactions.length}
          active={activeView === "transactions"}
          onClick={() => setActiveView("transactions")}
        />
      </div>

      {activeView === "pending" ? (
        <div style={panelStyle}>
          <h3 style={panelTitleStyle}>Pending Orders</h3>

          {pendingOrders.length === 0 ? (
            <div style={emptyStateStyle}>No pending orders.</div>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {pendingOrders.map((order) => (
                <div key={order.id} style={rowCardStyle}>
                  <div style={rowTitleStyle}>
                    {order.station || "No station"} • {order.status}
                  </div>
                  <div style={rowSubtitleStyle}>
                    Requested by: {order.requestedBy || "-"}
                  </div>
                  <div style={rowSubtitleStyle}>
                    Items: {order.items?.map((item) => `${item.name} x${item.qty}`).join(", ") || "-"}
                  </div>
                  {order.notes ? (
                    <div style={rowSubtitleStyle}>Notes: {order.notes}</div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <AdminInventoryManager view={activeView} />
      )}
    </div>
  );
}

function FilterCard({ title, value, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...statCardStyle,
        cursor: "pointer",
        textAlign: "left",
        background: active ? "#dbeafe" : "#f8fafc",
        border: active ? "2px solid #3b82f6" : "1px solid #dbe3ee",
      }}
    >
      <div style={statLabelStyle}>{title}</div>
      <div style={statValueStyle}>{value}</div>
    </button>
  );
}

function downloadCsv(filename, rows) {
  const csvContent = rows
    .map((row) =>
      row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

const pageCardStyle = {
  background: "#ffffff",
  color: "#111827",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

const headerRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "start",
  gap: "16px",
  marginBottom: "24px",
};

const exportButtonsWrapStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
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

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "16px",
  marginBottom: "24px",
};

const statCardStyle = {
  borderRadius: "16px",
  padding: "18px",
  border: "1px solid #dbe3ee",
};

const statLabelStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginBottom: "10px",
  fontWeight: 600,
};

const statValueStyle = {
  fontSize: "34px",
  lineHeight: 1,
  fontWeight: 800,
  color: "#111827",
};

const panelStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "18px",
};

const panelTitleStyle = {
  margin: "0 0 14px 0",
  fontSize: "20px",
  color: "#111827",
};

const rowCardStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "14px",
};

const rowTitleStyle = {
  fontWeight: 700,
  color: "#111827",
  marginBottom: "6px",
};

const rowSubtitleStyle = {
  color: "#4b5563",
  fontSize: "14px",
  lineHeight: 1.4,
};

const emptyStateStyle = {
  color: "#6b7280",
  background: "#ffffff",
  border: "1px dashed #d1d5db",
  borderRadius: "12px",
  padding: "16px",
};

const primaryButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#0f766e",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};