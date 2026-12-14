export const products = [
  { sku: "MUG-001", name: "Ceramic mug", price: 12, stock: 24 },
  { sku: "TOW-002", name: "Tea towel", price: 8.5, stock: 0 },
  { sku: "BAG-003", name: "Cotton tote bag", price: 4.5, stock: 150 },
  { sku: "CND-004", name: "Lavender candle", price: 15, stock: 7 },
];

export const orders = [
  { id: "A1001", customer_email: "maria.gomez@example.com", status: "shipped", items: ["3 x Ceramic mug"], eta: "2026-12-18" },
  { id: "A1002", customer_email: "john.carter@acme-events.com", status: "processing", items: ["10 x Cotton tote bag"], eta: null },
  { id: "A1003", customer_email: "lucia.fernandez@example.com", status: "delivered", items: ["2 x Lavender candle"], eta: null },
];