import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";

export default function Catalog() {
  const { activeItems = [], categories = [], addToCart } = useStore();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [itemsPerPage, setItemsPerPage] = useState(24);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredItems = useMemo(() => {
    return (activeItems || [])
      .filter((item) => {
        if (selectedCategory === "All") return true;
        return item.category === selectedCategory;
      })
      .filter((item) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;

        return (
          (item.name || "").toLowerCase().includes(q) ||
          (item.sku || "").toLowerCase().includes(q) ||
          (item.category || "").toLowerCase().includes(q) ||
          (item.location || "").toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [activeItems, search, selectedCategory]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const paginatedItems = filteredItems.slice(startIndex, endIndex);

  const showingStart = totalItems === 0 ? 0 : startIndex + 1;
  const showingEnd = totalItems === 0 ? 0 : Math.min(endIndex, totalItems);

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  return (
    <div style={pageCardStyle}>
      <div style={headerBlockStyle}>
        <h2 style={pageTitleStyle}>Inventory Catalog</h2>
        <p style={pageSubtitleStyle}>
          Search inventory, filter by category, and add items to the cart.
        </p>
      </div>

      <div style={toolbarStyle}>
        <div style={toolbarControlsStyle}>
          <div style={fieldBlockStyle}>
            <label style={labelStyle}>Search</label>
            <input
              type="text"
              placeholder="Search item name, SKU, category, location..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ ...inputStyle, minWidth: "280px" }}
            />
          </div>

          <div style={fieldBlockStyle}>
            <label style={labelStyle}>Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              style={inputStyle}
            >
              <option value="All">All Categories</option>
              {(categories || []).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div style={fieldBlockStyle}>
            <label style={labelStyle}>Items Per Page</label>
            <select
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(e.target.value)}
              style={inputStyle}
            >
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={96}>96</option>
            </select>
          </div>
        </div>

        <div style={countBadgeStyle}>
          Showing {showingStart}-{showingEnd} of {totalItems}
        </div>
      </div>

      {totalItems === 0 ? (
        <div style={emptyStateStyle}>No items match your current filters.</div>
      ) : (
        <>
          <div style={gridStyle}>
            {paginatedItems.map((item) => (
              <div key={item.id} style={itemCardStyle}>
                <div style={{ marginBottom: "10px" }}>
                  <h3 style={itemTitleStyle}>{item.name || "Unnamed Item"}</h3>
                  <div style={categoryBadgeStyle}>{item.category || "Uncategorized"}</div>
                </div>

                <div style={itemMetaGridStyle}>
                  <div>
                    <span style={metaLabelStyle}>SKU:</span> {item.sku || "-"}
                  </div>
                  <div>
                    <span style={metaLabelStyle}>Unit:</span> {item.unit || "each"}
                  </div>
                  <div>
                    <span style={metaLabelStyle}>Location:</span> {item.location || "-"}
                  </div>
                  <div>
                    <span style={metaLabelStyle}>Stock:</span>{" "}
                    <span
                      style={{
                        ...stockValueStyle,
                        color:
                          item.stock < 0
                            ? "#b91c1c"
                            : item.stock <= 5
                            ? "#b45309"
                            : "#166534",
                      }}
                    >
                      {item.stock ?? 0}
                    </span>
                  </div>
                </div>

                {item.description ? (
                  <div style={descriptionStyle}>{item.description}</div>
                ) : null}

                {item.stock < 0 ? (
                  <div style={warningStyle}>
                    Overdrawn item. Inventory count is below zero.
                  </div>
                ) : item.stock <= 5 ? (
                  <div style={lowStockStyle}>Low stock item.</div>
                ) : null}

                <button
                  onClick={() => addToCart && addToCart(item, 1)}
                  style={primaryButtonStyle}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

          <div style={paginationWrapStyle}>
            <PaginationButton
              onClick={() => setCurrentPage(1)}
              disabled={safeCurrentPage === 1}
            >
              First
            </PaginationButton>

            <PaginationButton
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={safeCurrentPage === 1}
            >
              Prev
            </PaginationButton>

            <div style={pageIndicatorStyle}>
              Page {safeCurrentPage} of {totalPages}
            </div>

            <PaginationButton
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={safeCurrentPage === totalPages}
            >
              Next
            </PaginationButton>

            <PaginationButton
              onClick={() => setCurrentPage(totalPages)}
              disabled={safeCurrentPage === totalPages}
            >
              Last
            </PaginationButton>
          </div>
        </>
      )}
    </div>
  );
}

function PaginationButton({ children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 14px",
        borderRadius: "10px",
        border: "1px solid #cbd5e1",
        background: disabled ? "#e5e7eb" : "#ffffff",
        color: disabled ? "#94a3b8" : "#111827",
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 700,
      }}
    >
      {children}
    </button>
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

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
  gap: "18px",
};

const itemCardStyle = {
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  borderRadius: "16px",
  padding: "18px",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const itemTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "22px",
  lineHeight: 1.2,
  color: "#111827",
};

const categoryBadgeStyle = {
  display: "inline-block",
  padding: "6px 10px",
  borderRadius: "999px",
  background: "#e0f2fe",
  color: "#0369a1",
  fontWeight: 700,
  fontSize: "13px",
};

const itemMetaGridStyle = {
  display: "grid",
  gap: "8px",
  color: "#374151",
  fontSize: "14px",
};

const metaLabelStyle = {
  fontWeight: 700,
  color: "#111827",
};

const stockValueStyle = {
  fontWeight: 800,
};

const descriptionStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "12px",
  color: "#4b5563",
  fontSize: "14px",
  lineHeight: 1.45,
};

const warningStyle = {
  background: "#fef2f2",
  border: "1px solid #fecaca",
  color: "#b91c1c",
  borderRadius: "10px",
  padding: "10px 12px",
  fontWeight: 700,
  fontSize: "14px",
};

const lowStockStyle = {
  background: "#fff7ed",
  border: "1px solid #fdba74",
  color: "#b45309",
  borderRadius: "10px",
  padding: "10px 12px",
  fontWeight: 700,
  fontSize: "14px",
};

const primaryButtonStyle = {
  marginTop: "auto",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
};

const paginationWrapStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",
  marginTop: "24px",
};

const pageIndicatorStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  background: "#f8fafc",
  border: "1px solid #dbe3ee",
  color: "#111827",
  fontWeight: 700,
};

const emptyStateStyle = {
  color: "#6b7280",
  background: "#ffffff",
  border: "1px dashed #d1d5db",
  borderRadius: "12px",
  padding: "18px",
};