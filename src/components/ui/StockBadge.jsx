function StockBadge({ stock }) {
  let label = "In Stock";
  let classes = "bg-green-700 text-white";

  if (stock <= 0) {
    label = "Overdrawn";
    classes = "bg-red-700 text-white";
  } else if (stock <= 10) {
    label = "Low Stock";
    classes = "bg-yellow-500 text-black";
  }

  return (
    <span className={`px-2 py-1 rounded text-sm font-semibold ${classes}`}>
      {label}
    </span>
  );
}

export default StockBadge;