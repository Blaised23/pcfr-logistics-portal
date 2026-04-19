import React, { useEffect, useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";

export default function Orders() {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    });
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return sortedOrders.filter((order) => {
      const matchesStatus =
        statusFilter === "All" ? true : (order.status || "") === statusFilter;

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (order.station || "").toLowerCase().includes(q) ||
        (order.requestedBy || "").toLowerCase().includes(q) ||
        (order.notes || "").toLowerCase().includes(q) ||
        (order.items || []).some((item) =>
          `${item.name || ""} ${item.sku || ""}`.toLowerCase().includes(q)
        );

      return matchesStatus && matchesSearch;
    });
  }, [sortedOrders, statusFilter, search]);

  useEffect(() => {
    if (filteredOrders.length === 0) {
      setSelectedOrderId("");
      return;
    }

    const stillExists = filteredOrders.some((order) => order.id === selectedOrderId);
    if (!selectedOrderId || !stillExists) {
      setSelectedOrderId(filteredOrders[0].id);
    }
  }, [filteredOrders, selectedOrderId]);

  const selectedOrder = useMemo(() => {
    return filteredOrders.find((order) => order.id === selectedOrderId) || null;
  }, [filteredOrders, selectedOrderId]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "Pending").length,
      picking: orders.filter((o) => o.status === "Picking").length,
      ready: orders.filter((o) => o.status === "Ready").length,
      fulfilled: orders.filter((o) => o.status === "Fulfilled").length,
      backordered: orders.filter((o) => o.status === "Backordered").length,
    };
  }, [orders]);

  const handlePrintSelected = () => {
    if (!selectedOrder) return;

    const orderHtml = `
      <html>
        <head>
          <title>Pull Sheet - ${escapeHtml(selectedOrder.station || "Order")}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 24px;
              color: #111827;
            }
            h1, h2, h3, p {
              margin: 0 0 10px 0;
            }
            .section {
              margin-top: 24px;
              padding: 16px;
              border: 1px solid #d1d5db;
              border-radius: 12px;
            }
            .item {
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .item:last-child {
              border-bottom: none;
            }
            .muted {
              color: #4b5563;
              font-size: 14px;
            }
            .status {
              display: inline-block;
              padding: 6px 10px;
              border: 1px solid #cbd5e1;
              border-radius: 999px;
              font-weight: bold;
              margin-top: 6px;
            }
          </style>
        </head>
        <body>
          <h1>PCFR Logistics Pull Sheet</h1>
          <div class="section">
            <h2>${escapeHtml(selectedOrder.station || "No station selected")}</h2>
            <p><strong>Requested By:</strong> ${escapeHtml(selectedOrder.requestedBy || "-")}</p>
            <p><strong>Submitted:</strong> ${escapeHtml(formatDate(selectedOrder.createdAt))}</p>
            <p><strong>Status:</strong></p>
            <div class="status">${escapeHtml(selectedOrder.status || "Pending")}</div>
          </div>

          <div class="section">
            <h3>Items to Pull</h3>
            ${(selectedOrder.items || [])
              .map(
                (item) => `
                  <div class="item">
                    <p><strong>${escapeHtml(item.name || "Unnamed Item")}</strong></p>
                    <p class="muted">Qty: ${escapeHtml(String(item.qty ?? 0))}${
                      item.sku ? ` • SKU: ${escapeHtml(item.sku)}` : ""
                    }${item.category ? ` • ${escapeHtml(item.category)}` : ""}</p>
                  </div>
                `
              )
              .join("")}
          </div>

          ${
            selectedOrder.notes
              ? `
            <div class="section">
              <h3>Notes</h3>
              <p>${escapeHtml(selectedOrder.notes)}</p>
            </div>
          `
              : ""
          }
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;

    printWindow.document.open();
    printWindow.document.write(orderHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div style={pageCardStyle}>
      <div style={headerBlockStyle}>
        <h2 style={pageTitleStyle}>Order Queue</h2>
        <p style={pageSubtitleStyle}>
          Select an order from the queue to view details, update status, and print a pull sheet.
        </p>
      </div>

      <div style={statsGridStyle}>
        <StatCard title="Total Orders" value={counts.total} />
        <StatCard title="Pending" value={counts.pending} />
        <StatCard title="Picking" value={counts.picking} />
        <StatCard title="Ready" value={counts.ready} />
        <StatCard title="Fulfilled" value={counts.fulfilled} />
        <StatCard title="Backordered" value={counts.backordered} />
      </div>

      <div style={toolbarStyle}>
        <div style={toolbarControlsStyle}>
          <div style={fieldBlockStyle}>
            <label style={labelStyle}>Search</label>
            <input
              type="text"
              placeholder="Search station, requester, notes, or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...inputStyle, minWidth: "280px" }}
            />
          </div>

          <div style={fieldBlockStyle}>
            <label style={labelStyle}>Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Picking">Picking</option>
              <option value="Ready">Ready</option>
              <option value="Fulfilled">Fulfilled</option>
              <option value="Backordered">Backordered</option>
            </select>
          </div>
        </div>

        <div style={countBadgeStyle}>
          Showing {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div style={emptyStateStyle}>No orders match your current filter.</div>
      ) : (
        <div style={masterDetailGridStyle}>
          <div style={listPanelStyle}>
            <div style={panelTitleStyle}>Orders</div>

            <div style={ordersListStyle}>
              {filteredOrders.map((order) => {
                const isSelected = order.id === selectedOrderId;
                const itemCount = (order.items || []).reduce(
                  (sum, item) => sum + (Number(item.qty) || 0),
                  0
                );

                return (
                  <button
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    style={{
                      ...orderListItemStyle,
                      background: isSelected ? "#dbeafe" : "#ffffff",
                      border: isSelected ? "2px solid #3b82f6" : "1px solid #e5e7eb",
                    }}
                  >
                    <div style={orderListTopRowStyle}>
                      <div style={orderListTitleStyle}>
                        {order.station || "No station selected"}
                      </div>
                      <div style={miniStatusPill(order.status)}>
                        {order.status || "Pending"}
                      </div>
                    </div>

                    <div style={orderListMetaStyle}>
                      Requested by: {order.requestedBy || "-"}
                    </div>
                    <div style={orderListMetaStyle}>
                      Submitted: {formatDate(order.createdAt)}
                    </div>
                    <div style={orderListMetaStyle}>
                      Items: {itemCount}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={detailPanelStyle}>
            {selectedOrder ? (
              <>
                <div style={detailHeaderStyle}>
                  <div>
                    <h3 style={detailTitleStyle}>
                      {selectedOrder.station || "No station selected"}
                    </h3>
                    <div style={detailMetaStyle}>
                      Requested by: {selectedOrder.requestedBy || "-"}
                    </div>
                    <div style={detailMetaStyle}>
                      Submitted: {formatDate(selectedOrder.createdAt)}
                    </div>
                  </div>

                  <div style={detailActionsStyle}>
                    <div style={statusPill(selectedOrder.status)}>
                      {selectedOrder.status || "Pending"}
                    </div>

                    <select
                      value={selectedOrder.status || "Pending"}
                      onChange={(e) =>
                        updateOrderStatus(selectedOrder.id, e.target.value)
                      }
                      style={statusSelectStyle}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Picking">Picking</option>
                      <option value="Ready">Ready</option>
                      <option value="Fulfilled">Fulfilled</option>
                      <option value="Backordered">Backordered</option>
                    </select>

                    <button onClick={handlePrintSelected} style={printButtonStyle}>
                      Print Pull Sheet
                    </button>
                  </div>
                </div>

                {selectedOrder.notes ? (
                  <div style={notesBoxStyle}>
                    <strong>Notes:</strong> {selectedOrder.notes}
                  </div>
                ) : null}

                <div style={itemsSectionStyle}>
                  <div style={itemsSectionTitleStyle}>Items to Pull</div>

                  <div style={itemsGridStyle}>
                    {(selectedOrder.items || []).map((item, index) => (
                      <div
                        key={`${selectedOrder.id}_${item.id}_${index}`}
                        style={itemRowStyle}
                      >
                        <div style={itemNameStyle}>{item.name || "Unnamed Item"}</div>
                        <div style={itemDetailsStyle}>
                          Qty: {item.qty}
                          {item.sku ? ` • SKU: ${item.sku}` : ""}
                          {item.category ? ` • ${item.category}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div style={emptyStateStyle}>Select an order to view details.</div>
            )}
          </div>
        </div>
      )}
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

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function statusPill(status) {
  let bg = "#e5e7eb";
  let border = "#cbd5e1";
  let color = "#374151";

  if (status === "Pending") {
    bg = "#fef3c7";
    border = "#fcd34d";
    color = "#92400e";
  } else if (status === "Picking") {
    bg = "#dbeafe";
    border = "#93c5fd";
    color = "#1d4ed8";
  } else if (status === "Ready") {
    bg = "#dcfce7";
    border = "#86efac";
    color = "#166534";
  } else if (status === "Fulfilled") {
    bg = "#e0f2fe";
    border = "#7dd3fc";
    color = "#0369a1";
  } else if (status === "Backordered") {
    bg = "#fee2e2";
    border = "#fca5a5";
    color = "#b91c1c";
  }

  return {
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: "999px",
    background: bg,
    border: `1px solid ${border}`,
    color,
    fontWeight: 700,
    fontSize: "13px",
    textAlign: "center",
  };
}

function miniStatusPill(status) {
  return {
    ...statusPill(status),
    padding: "6px 10px",
    fontSize: "12px",
  };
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

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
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

const toolbarStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "end",
  gap: "16px",
  marginBottom: "22px",
};

const toolbarControlsStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "14px",
  alignItems: "end",
};

const fieldBlockStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
};

const labelStyle = {
  fontWeight: 700,
  color: "#111827",
  fontSize: "14px",
};

const inputStyle = {
  padding: "11px 12px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  background: "#ffffff",
  color: "#111827",
  minWidth: "180px",
};

const countBadgeStyle = {
  padding: "12px 14px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "12px",
  color: "#1d4ed8",
  fontWeight: 700,
};

const masterDetailGridStyle = {
  display: "grid",
  gridTemplateColumns: "360px 1fr",
  gap: "20px",
  alignItems: "start",
};

const listPanelStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "16px",
  position: "sticky",
  top: "16px",
};

const detailPanelStyle = {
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

const ordersListStyle = {
  display: "grid",
  gap: "12px",
  maxHeight: "70vh",
  overflowY: "auto",
  paddingRight: "4px",
};

const orderListItemStyle = {
  borderRadius: "14px",
  padding: "14px",
  cursor: "pointer",
  textAlign: "left",
};

const orderListTopRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "start",
  gap: "8px",
  marginBottom: "8px",
};

const orderListTitleStyle = {
  fontWeight: 800,
  color: "#111827",
  fontSize: "16px",
  lineHeight: 1.2,
};

const orderListMetaStyle = {
  color: "#4b5563",
  fontSize: "13px",
  marginTop: "4px",
};

const detailHeaderStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "start",
  gap: "14px",
  marginBottom: "14px",
};

const detailTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "28px",
  lineHeight: 1.2,
  color: "#111827",
};

const detailMetaStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginTop: "4px",
};

const detailActionsStyle = {
  display: "grid",
  gap: "10px",
  minWidth: "200px",
};

const statusSelectStyle = {
  padding: "10px 12px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  background: "#ffffff",
  color: "#111827",
};

const printButtonStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const notesBoxStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "12px",
  color: "#374151",
  fontSize: "14px",
  marginBottom: "14px",
};

const itemsSectionStyle = {
  marginTop: "6px",
};

const itemsSectionTitleStyle = {
  fontWeight: 800,
  color: "#111827",
  marginBottom: "10px",
  fontSize: "16px",
};

const itemsGridStyle = {
  display: "grid",
  gap: "10px",
};

const itemRowStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "12px",
};

const itemNameStyle = {
  fontWeight: 700,
  color: "#111827",
  marginBottom: "6px",
};

const itemDetailsStyle = {
  color: "#4b5563",
  fontSize: "14px",
  lineHeight: 1.4,
};

const emptyStateStyle = {
  color: "#6b7280",
  background: "#ffffff",
  border: "1px dashed #d1d5db",
  borderRadius: "12px",
  padding: "18px",
};