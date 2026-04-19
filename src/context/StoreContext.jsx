import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import inventoryData from "../data/inventory.json";

const StoreContext = createContext();

const STORAGE_KEYS = {
  ITEMS: "pcfr_items",
  CART: "pcfr_cart",
  ORDERS: "pcfr_orders",
  TRANSACTIONS: "pcfr_transactions",
};

function safeLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to load ${key} from localStorage`, error);
    return fallback;
  }
}

function normalizeSeedItems(items = []) {
  return items.map((item, index) => ({
    id: item.id || `item_${index + 1}`,
    name: item.name || item.itemName || "Unnamed Item",
    sku: item.sku || item.itemNumber || "",
    category: item.category || "Uncategorized",
    stock:
      Number.isFinite(Number(item.stock))
        ? Number(item.stock)
        : Number.isFinite(Number(item.quantityOnHand))
        ? Number(item.quantityOnHand)
        : 0,
    unit: item.unit || "each",
    location: item.location || "",
    description: item.description || "",
    active: item.active !== false,
  }));
}

export function StoreProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = safeLoad(STORAGE_KEYS.ITEMS, null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return normalizeSeedItems(inventoryData);
  });

  const [cart, setCart] = useState(() => {
    const saved = safeLoad(STORAGE_KEYS.CART, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [orders, setOrders] = useState(() => {
    const saved = safeLoad(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = safeLoad(STORAGE_KEYS.TRANSACTIONS, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  const activeItems = useMemo(() => {
    return items.filter((item) => item.active !== false);
  }, [items]);

  const categories = useMemo(() => {
    const unique = [...new Set(items.map((item) => item.category).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [items]);

  const lowStockItems = useMemo(() => {
    return items.filter((item) => item.active !== false && item.stock > 0 && item.stock <= 5);
  }, [items]);

  const overdrawnItems = useMemo(() => {
    return items.filter((item) => item.stock < 0);
  }, [items]);

  const logTransaction = ({
    type,
    itemId = "",
    itemName = "",
    qty = 0,
    reason = "",
    station = "",
    requestedBy = "",
    notes = "",
  }) => {
    const txn = {
      id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      type,
      itemId,
      itemName,
      qty,
      reason,
      station,
      requestedBy,
      notes,
    };

    setTransactions((prev) => [txn, ...prev]);
  };

  const addToCart = (item, qty = 1) => {
    const quantity = Number(qty) || 1;

    setCart((prev) => {
      const existing = prev.find((line) => line.id === item.id);

      if (existing) {
        return prev.map((line) =>
          line.id === item.id ? { ...line, qty: line.qty + quantity } : line
        );
      }

      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          sku: item.sku || "",
          category: item.category || "",
          qty: quantity,
        },
      ];
    });
  };

  const updateCartQty = (itemId, qty) => {
    const quantity = Number(qty) || 0;

    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((line) => line.id !== itemId);
      }

      return prev.map((line) =>
        line.id === itemId ? { ...line, qty: quantity } : line
      );
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((line) => line.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const submitOrder = ({ station = "", requestedBy = "", notes = "" }) => {
    if (!cart.length) return;

    const newOrder = {
      id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      station,
      requestedBy,
      notes,
      status: "Pending",
      items: cart,
    };

    setOrders((prev) => [newOrder, ...prev]);

    setItems((prev) =>
      prev.map((item) => {
        const orderedLine = cart.find((line) => line.id === item.id);
        if (!orderedLine) return item;

        return {
          ...item,
          stock: item.stock - orderedLine.qty,
        };
      })
    );

    cart.forEach((line) => {
      logTransaction({
        type: "ORDER_SUBMITTED",
        itemId: line.id,
        itemName: line.name,
        qty: -Math.abs(line.qty),
        station,
        requestedBy,
        notes,
      });
    });

    setCart([]);
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const addInventoryItem = (payload) => {
    const newItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: payload.name?.trim() || "New Item",
      sku: payload.sku?.trim() || "",
      category: payload.category?.trim() || "Uncategorized",
      stock: Number(payload.stock) || 0,
      unit: payload.unit?.trim() || "each",
      location: payload.location?.trim() || "",
      description: payload.description?.trim() || "",
      active: true,
    };

    setItems((prev) => [newItem, ...prev]);

    logTransaction({
      type: "ITEM_CREATED",
      itemId: newItem.id,
      itemName: newItem.name,
      qty: newItem.stock,
      reason: payload.reason || "New inventory item created",
    });
  };

  const restockItem = (itemId, qty, reason = "Restock") => {
    const amount = Number(qty) || 0;
    if (amount <= 0) return;

    let itemName = "";

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        itemName = item.name;
        return { ...item, stock: item.stock + amount };
      })
    );

    logTransaction({
      type: "RESTOCK",
      itemId,
      itemName,
      qty: amount,
      reason,
    });
  };

  const adjustInventory = (itemId, qtyDelta, reason = "Manual adjustment") => {
    const amount = Number(qtyDelta) || 0;
    if (amount === 0) return;

    let itemName = "";

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        itemName = item.name;
        return { ...item, stock: item.stock + amount };
      })
    );

    logTransaction({
      type: "ADJUSTMENT",
      itemId,
      itemName,
      qty: amount,
      reason,
    });
  };

  const deactivateItem = (itemId, reason = "Item deactivated") => {
    let itemName = "";

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        itemName = item.name;
        return { ...item, active: false };
      })
    );

    logTransaction({
      type: "ITEM_DEACTIVATED",
      itemId,
      itemName,
      qty: 0,
      reason,
    });
  };

  const reactivateItem = (itemId, reason = "Item reactivated") => {
    let itemName = "";

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        itemName = item.name;
        return { ...item, active: true };
      })
    );

    logTransaction({
      type: "ITEM_REACTIVATED",
      itemId,
      itemName,
      qty: 0,
      reason,
    });
  };

  const resetAllData = () => {
    const freshItems = normalizeSeedItems(inventoryData);

    setItems(freshItems);
    setCart([]);
    setOrders([]);
    setTransactions([]);

    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(freshItems));
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
  };

  const value = {
    items,
    activeItems,
    categories,
    cart,
    orders,
    transactions,
    lowStockItems,
    overdrawnItems,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    submitOrder,
    updateOrderStatus,
    addInventoryItem,
    restockItem,
    adjustInventory,
    deactivateItem,
    reactivateItem,
    resetAllData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error("useStore must be used inside a StoreProvider");
  }

  return context;
}