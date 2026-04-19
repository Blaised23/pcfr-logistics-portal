export function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function stockState(stock) {
  if (stock <= 0) return "overdrawn";
  if (stock <= 10) return "low";
  return "ok";
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function isoNow() {
  return new Date().toISOString();
}