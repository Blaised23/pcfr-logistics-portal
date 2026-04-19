import React from "react";
import { useStore } from "../context/StoreContext";

export default function Dashboard() {
  const { orders, transactions, lowStockItems, overdrawnItems, cart } = useStore();

  const pendingOrders = orders.filter((order) => order.status === "Pending").length;
  const totalOrders = orders.length;
  const totalTransactions = transactions.length;
  const cartItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const recentOrders = orders.slice(0, 5);
  const recentTransactions = transactions.slice(0, 8);

  return (
    <div style={pageCardStyle}>
      <div style={headerBlockStyle}>
        <h2 style={pageTitleStyle}>Dashboard</h2>
        <p style={pageSubtitleStyle}>
          Quick view of orders, stock issues, and recent activity.
        </p>
      </div>

      <div style={statsGridStyle}>
        <StatCard title="Pending Orders" value={pendingOrders} />
        <StatCard title="Total Orders" value={totalOrders} />
        <StatCard title="Transactions" value={totalTransactions} />
        <StatCard title="Items In Cart" value={cartItems} />
      </div>

      <div style={twoColumnGridStyle}>
        <Panel title={`Low Stock Items (${lowStockItems.length})`}>
          {lowStockItems.length === 0 ? (
            <EmptyState>No low stock items right now.</EmptyState>
          ) : (
            lowStockItems.map((item) => (
              <RowCard
                key={item.id}
                title={item.name}
                subtitle={`Stock: ${item.stock} • Category: ${item.category || "-"}`}
              />
            ))
          )}
        </Panel>

        <Panel title={`Overdrawn Items (${overdrawnItems.length})`}>
          {overdrawnItems.length === 0 ? (
            <EmptyState>No overdrawn items right now.</EmptyState>
          ) : (
            overdrawnItems.map((item) => (
              <RowCard
                key={item.id}
                title={item.name}
                subtitle={`Stock: ${item.stock} • Category: ${item.category || "-"}`}
              />
            ))
          )}
        </Panel>
      </div>

      <div style={twoColumnGridStyle}>
        <Panel title="Recent Orders">
          {recentOrders.length === 0 ? (
            <EmptyState>No orders submitted yet.</EmptyState>
          ) : (
            recentOrders.map((order) => (
              <RowCard
                key={order.id}
                title={`${order.station || "No station"} • ${order.status}`}
                subtitle={`Requested by: ${order.requestedBy || "-"} • Items: ${
                  order.items?.map((item) => `${item.name} x${item.qty}`).join(", ") || "-"
                }`}
              />
            ))
          )}
        </Panel>

        <Panel title="Recent Transactions">
          {recentTransactions.length === 0 ? (
            <EmptyState>No transactions yet.</EmptyState>
          ) : (
            recentTransactions.map((txn) => (
              <RowCard
                key={txn.id}
                title={`${txn.type} • ${txn.itemName || "-"}`}
                subtitle={`Qty: ${txn.qty}${txn.station ? ` • Station: ${txn.station}` : ""}`}
              />
            ))
          )}
        </Panel>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div style={statCardStyle}>
      <div style={statLabelStyle}>{title}</div>
      <div style={statValueStyle}>{value}</div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div style={panelStyle}>
      <h3 style={panelTitleStyle}>{title}</h3>
      <div style={{ display: "grid", gap: "12px" }}>{children}</div>
    </div>
  );
}

function RowCard({ title, subtitle }) {
  return (
    <div style={rowCardStyle}>
      <div style={rowTitleStyle}>{title}</div>
      <div style={rowSubtitleStyle}>{subtitle}</div>
    </div>
  );
}

function EmptyState({ children }) {
  return <div style={emptyStateStyle}>{children}</div>;
}

const pageCardStyle = {
  background: "#ffffff",
  color: "#111827",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

const headerBlockStyle = {
  marginBottom: "24px",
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
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "16px",
  marginBottom: "24px",
};

const twoColumnGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  gap: "20px",
  marginBottom: "24px",
};

const statCardStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "18px",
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