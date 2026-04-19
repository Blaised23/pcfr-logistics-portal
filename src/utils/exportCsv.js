export function exportOrdersToCsv(orders) {
  const rows = [];

  for (const order of orders) {
    for (const line of order.lines || []) {
      rows.push({
        order_id: order.id,
        created_at: order.createdAt,
        station_number: order.stationNumber,
        station_name: order.stationName,
        requested_by: order.requestedBy,
        notes: order.notes || "",
        status: order.status,
        item_id: line.itemId,
        sku: line.sku,
        item_name: line.name,
        category: line.category,
        charge_code: line.chargeCode,
        unit_type: line.unitType,
        qty: line.qty,
        previous_stock: line.previousStock,
        new_stock: line.newStock,
        overdrawn: line.overdrawn ? "YES" : "NO",
      });
    }
  }

  if (rows.length === 0) {
    alert("No orders available to export.");
    return;
  }

  const headers = Object.keys(rows[0]);

  const escapeCsvValue = (value) => {
    if (value === null || value === undefined) return "";
    const stringValue = String(value);
    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n")
    ) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const csvLines = [
    headers.join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCsvValue(row[header])).join(",")
    ),
  ];

  const csvContent = csvLines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `pcfr-orders-export-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}