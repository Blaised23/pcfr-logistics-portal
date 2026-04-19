import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";

export default function AdminInventoryManager({ view = "active" }) {
  const {
    items,
    categories,
    transactions,
    lowStockItems,
    overdrawnItems,
    addInventoryItem,
    restockItem,
    adjustInventory,
    deactivateItem,
    reactivateItem,
  } = useStore();

  const [search, setSearch] = useState("");

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    sku: "",
    category: "",
    stock: 0,
    unit: "each",
    location: "",
    description: "",
    reason: "New inventory item added",
  });

  const [restockValues, setRestockValues] = useState({});
  const [adjustValues, setAdjustValues] = useState({});
  const [adjustReasons, setAdjustReasons] = useState({});

  const activeItems = useMemo(
    () => items.filter((item) => item.active !== false),
    [items]
  );

  const inactiveItems = useMemo(
    () => items.filter((item) => item.active === false),
    [items]
  );

  const visibleItems = useMemo(() => {
    let baseItems = [];

    if (view === "inactive") {
      baseItems = inactiveItems;
    } else if (view === "lowstock") {
      baseItems = lowStockItems;
    } else if (view === "overdrawn") {
      baseItems = overdrawnItems;
    } else {
      baseItems = activeItems;
    }

    const q = search.trim().toLowerCase();
    if (!q) return baseItems;

    return baseItems.filter((item) => {
      return (
        (item.name || "").toLowerCase().includes(q) ||
        (item.sku || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q)
      );
    });
  }, [view, activeItems, inactiveItems, lowStockItems, overdrawnItems, search]);

  const visibleTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return transactions.slice(0, 50);

    return transactions.filter((txn) => {
      return (
        (txn.type || "").toLowerCase().includes(q) ||
        (txn.itemName || "").toLowerCase().includes(q) ||
        (txn.reason || "").toLowerCase().includes(q) ||
        (txn.station || "").toLowerCase().includes(q) ||
        (txn.requestedBy || "").toLowerCase().includes(q)
      );
    });
  }, [transactions, search]);

  const handleNewItemChange = (field, value) => {
    setNewItemForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddItem = (e) => {
    e.preventDefault();

    if (!newItemForm.name.trim()) {
      alert("Item name is required.");
      return;
    }

    addInventoryItem(newItemForm);

    setNewItemForm({
      name: "",
      sku: "",
      category: "",
      stock: 0,
      unit: "each",
      location: "",
      description: "",
      reason: "New inventory item added",
    });
  };

  const handleRestock = (itemId) => {
    const qty = Number(restockValues[itemId] || 0);

    if (qty <= 0) {
      alert("Enter a restock quantity greater than 0.");
      return;
    }

    restockItem(itemId, qty, "Admin restock");

    setRestockValues((prev) => ({
      ...prev,
      [itemId]: "",
    }));
  };

  const handleAdjust = (itemId) => {
    const qtyDelta = Number(adjustValues[itemId] || 0);
    const reason = (adjustReasons[itemId] || "").trim();

    if (qtyDelta === 0) {
      alert("Enter an adjustment amount. Use negative numbers to subtract.");
      return;
    }

    if (!reason) {
      alert("Adjustment reason is required.");
      return;
    }

    adjustInventory(itemId, qtyDelta, reason);

    setAdjustValues((prev) => ({
      ...prev,
      [itemId]: "",
    }));

    setAdjustReasons((prev) => ({
      ...prev,
      [itemId]: "",
    }));
  };

  const getSectionTitle = () => {
    if (view === "inactive") return "Inactive Inventory";
    if (view === "lowstock") return "Low Stock Items";
    if (view === "overdrawn") return "Overdrawn Items";
    if (view === "transactions") return "Recent Transactions";
    return "Active Inventory";
  };

  return (
    <div style={sectionWrapStyle}>
      <div style={sectionCardStyle}>
        <div style={{ marginBottom: "20px" }}>
          <h3 style={sectionTitleStyle}>Add New Inventory Item</h3>
          <p style={sectionSubtitleStyle}>
            Create a new item and add it to the catalog.
          </p>
        </div>

        <form onSubmit={handleAddItem}>
          <div style={formGridStyle}>
            <div>
              <label style={labelStyle}>Item Name</label>
              <input
                style={inputStyle}
                value={newItemForm.name}
                onChange={(e) => handleNewItemChange("name", e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>SKU</label>
              <input
                style={inputStyle}
                value={newItemForm.sku}
                onChange={(e) => handleNewItemChange("sku", e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>Category</label>
              <input
                list="category-options"
                style={inputStyle}
                value={newItemForm.category}
                onChange={(e) => handleNewItemChange("category", e.target.value)}
              />
              <datalist id="category-options">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            <div>
              <label style={labelStyle}>Starting Stock</label>
              <input
                type="number"
                style={inputStyle}
                value={newItemForm.stock}
                onChange={(e) => handleNewItemChange("stock", e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>Unit</label>
              <input
                style={inputStyle}
                value={newItemForm.unit}
                onChange={(e) => handleNewItemChange("unit", e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>Location</label>
              <input
                style={inputStyle}
                value={newItemForm.location}
                onChange={(e) => handleNewItemChange("location", e.target.value)}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Description</label>
              <input
                style={inputStyle}
                value={newItemForm.description}
                onChange={(e) => handleNewItemChange("description", e.target.value)}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Reason for Log</label>
              <input
                style={inputStyle}
                value={newItemForm.reason}
                onChange={(e) => handleNewItemChange("reason", e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: "16px" }}>
            <button type="submit" style={primaryButtonStyle}>
              Add Inventory Item
            </button>
          </div>
        </form>
      </div>

      <div style={sectionCardStyle}>
        <div style={toolbarStyle}>
          <div>
            <h3 style={sectionTitleStyle}>{getSectionTitle()}</h3>
            <p style={sectionSubtitleStyle}>
              Search and manage the currently selected admin view.
            </p>
          </div>

          <input
            placeholder={
              view === "transactions"
                ? "Search type, item, reason, station..."
                : "Search item, SKU, category, location..."
            }
            style={{ ...inputStyle, minWidth: "320px", width: "320px" }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {view === "transactions" ? (
          <div style={{ display: "grid", gap: "12px" }}>
            {visibleTransactions.length === 0 ? (
              <div style={emptyStateStyle}>No transactions match your search.</div>
            ) : (
              visibleTransactions.map((txn) => (
                <div key={txn.id} style={transactionCardStyle}>
                  <div style={transactionTitleStyle}>
                    {txn.type} • {txn.itemName || "-"}
                  </div>
                  <div style={transactionMetaStyle}>Qty: {txn.qty}</div>
                  <div style={transactionMetaStyle}>
                    {txn.reason ? `Reason: ${txn.reason}` : "No reason provided"}
                  </div>
                  <div style={transactionMetaStyle}>
                    {txn.station ? `Station: ${txn.station}` : "No station"}
                  </div>
                  <div style={transactionMetaStyle}>
                    {txn.requestedBy ? `Requested By: ${txn.requestedBy}` : "No requester"}
                  </div>
                  <div style={transactionMetaStyle}>
                    {txn.timestamp ? new Date(txn.timestamp).toLocaleString() : ""}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: "14px" }}>
            {visibleItems.length === 0 ? (
              <div style={emptyStateStyle}>No items match your current view/search.</div>
            ) : (
              visibleItems.map((item) => (
                <div key={item.id} style={itemCardStyle}>
                  <div style={itemGridStyle}>
                    <div>
                      <div style={itemNameStyle}>{item.name}</div>
                      <div style={itemMetaStyle}>SKU: {item.sku || "-"}</div>
                      <div style={itemMetaStyle}>Category: {item.category || "-"}</div>
                      <div style={itemMetaStyle}>Stock: {item.stock}</div>
                      <div style={itemMetaStyle}>Unit: {item.unit || "each"}</div>
                      <div style={itemMetaStyle}>Location: {item.location || "-"}</div>
                      <div style={itemMetaStyle}>
                        Status: {item.active === false ? "Inactive" : "Active"}
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Restock Quantity</label>
                      <div style={actionRowStyle}>
                        <input
                          type="number"
                          placeholder="Qty"
                          style={{ ...inputStyle, width: "110px" }}
                          value={restockValues[item.id] || ""}
                          onChange={(e) =>
                            setRestockValues((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <button
                          style={greenButtonStyle}
                          onClick={() => handleRestock(item.id)}
                        >
                          Restock
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Manual Adjustment</label>
                      <div style={{ display: "grid", gap: "8px" }}>
                        <input
                          type="number"
                          placeholder="+10 or -3"
                          style={inputStyle}
                          value={adjustValues[item.id] || ""}
                          onChange={(e) =>
                            setAdjustValues((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <input
                          placeholder="Reason required"
                          style={inputStyle}
                          value={adjustReasons[item.id] || ""}
                          onChange={(e) =>
                            setAdjustReasons((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <button
                          style={orangeButtonStyle}
                          onClick={() => handleAdjust(item.id)}
                        >
                          Save Adjustment
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Status Action</label>
                      {item.active === false ? (
                        <button
                          style={primaryButtonStyle}
                          onClick={() => reactivateItem(item.id, "Admin reactivated item")}
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          style={redButtonStyle}
                          onClick={() => deactivateItem(item.id, "Admin deactivated item")}
                        >
                          Deactivate
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const sectionWrapStyle = {
  display: "grid",
  gap: "20px",
};

const sectionCardStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "18px",
  padding: "22px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
};

const sectionTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "28px",
  color: "#111827",
};

const sectionSubtitleStyle = {
  margin: 0,
  color: "#4b5563",
  fontSize: "15px",
};

const toolbarStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "end",
  gap: "12px",
  marginBottom: "18px",
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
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

const itemCardStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "14px",
  padding: "16px",
};

const itemGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "16px",
  alignItems: "start",
};

const itemNameStyle = {
  fontWeight: 800,
  fontSize: "18px",
  color: "#111827",
  marginBottom: "8px",
};

const itemMetaStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginTop: "4px",
};

const actionRowStyle = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const transactionCardStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "14px",
  padding: "14px",
};

const transactionTitleStyle = {
  fontWeight: 800,
  color: "#111827",
  marginBottom: "8px",
};

const transactionMetaStyle = {
  color: "#4b5563",
  fontSize: "14px",
  marginTop: "4px",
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

const greenButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#16a34a",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const orangeButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#ea580c",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const redButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};