// "MySQL-style" inventory table simulated in JS
const inventory = [
  { id: 1, name: "Wireless Earbuds", price: 2499, stock: 5, emoji: "🎧" },
  { id: 2, name: "Smartphone Stand", price: 799, stock: 3, emoji: "📱" },
  { id: 3, name: "Laptop Sleeve", price: 1299, stock: 4, emoji: "💻" },
  { id: 4, name: "Bluetooth Speaker", price: 1999, stock: 0, emoji: "🔊" },
  { id: 5, name: "Fitness Tracker", price: 2999, stock: 2, emoji: "⌚" },
];

const cart = [];
let testSessionActive = false;

// DOM
const productGrid = document.getElementById("productGrid");
const cartCountEl = document.getElementById("cartCount");
const cartSummaryEl = document.getElementById("cartSummary");
const cartListEl = document.getElementById("cartList");
const logListEl = document.getElementById("logList");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearLogBtn = document.getElementById("clearLog");
const startTestBtn = document.getElementById("startTest");
const showErrorsBtn = document.getElementById("showErrors");
const inventoryMetaEl = document.getElementById("inventoryMeta");
const searchInput = document.getElementById("searchInput");

// Helpers
function logEvent(message) {
  const li = document.createElement("li");
  const timestamp = new Date().toLocaleTimeString();
  li.textContent = `[${timestamp}] ${message}`;
  logListEl.prepend(li);
}

function formatPrice(p) {
  return `₹${p.toLocaleString("en-IN")}`;
}

// Render inventory
function renderInventory(filterText = "") {
  productGrid.innerHTML = "";
  const query = filterText.trim().toLowerCase();

  inventory.forEach((item) => {
    if (query && !item.name.toLowerCase().includes(query)) return;

    const card = document.createElement("article");
    card.className = "product-card";
    if (item.stock === 0) card.classList.add("out-of-stock");

    card.innerHTML = `
      <div class="product-image" aria-hidden="true">${item.emoji}</div>
      <div class="product-name">${item.name}</div>
      <div class="product-meta-row">
        <span class="price">${formatPrice(item.price)}</span>
        <span class="stock">${
          item.stock > 0 ? `In stock: ${item.stock}` : "Out of stock"
        }</span>
      </div>
      <div class="product-actions">
        <button class="add-btn" data-id="${item.id}" ${
      item.stock === 0 ? "disabled" : ""
    }>
          Add to cart
        </button>
        <button class="view-btn" type="button">View details</button>
      </div>
    `;

    productGrid.appendChild(card);
  });

  inventoryMetaEl.textContent = `Inventory: ${
    inventory.length
  } products · simulated table with stock updates.`;
}

// Cart
function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );

  cartCountEl.textContent = totalItems;
  cartSummaryEl.textContent = `${totalItems} items · ${formatPrice(
    totalPrice
  )}`;

  cartListEl.innerHTML = "";
  cart.forEach((item) => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <span class="cart-item-name">${item.name}</span>
      <span class="cart-item-qty">x${item.qty}</span>
      <span>${formatPrice(item.qty * item.price)}</span>
      <button class="cart-item-remove" data-id="${item.id}">Remove</button>
    `;
    cartListEl.appendChild(li);
  });
}

function addToCart(productId) {
  const product = inventory.find((p) => p.id === productId);
  if (!product) return;

  if (product.stock <= 0) {
    logEvent(
      `Error: User attempted to add "${product.name}" but inventory is 0.`
    );
    return;
  }

  let cartItem = cart.find((c) => c.id === productId);
  if (!cartItem) {
    cartItem = { ...product, qty: 0 };
    cart.push(cartItem);
  }

  cartItem.qty += 1;
  product.stock -= 1;

  logEvent(
    `Added "${product.name}" to cart. Qty now ${cartItem.qty}. Remaining stock ${product.stock}.`
  );

  if (testSessionActive && product.stock === 0) {
    logEvent(
      `Observation: Stock hit 0 mid‑session – confirm error messaging is clear.`
    );
  }

  renderInventory(searchInput.value);
  updateCartUI();
}

function removeFromCart(productId) {
  const idx = cart.findIndex((c) => c.id === productId);
  if (idx === -1) return;

  const item = cart[idx];
  const inventoryItem = inventory.find((p) => p.id === productId);
  if (inventoryItem) {
    inventoryItem.stock += item.qty;
  }

  logEvent(
    `Removed "${item.name}" from cart. Restored ${item.qty} units to inventory.`
  );

  cart.splice(idx, 1);
  renderInventory(searchInput.value);
  updateCartUI();
}

// Event listeners
productGrid.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".add-btn");
  const viewBtn = e.target.closest(".view-btn");

  if (addBtn) {
    const id = Number(addBtn.dataset.id);
    addToCart(id);
  }

  if (viewBtn) {
    logEvent(
      "User opened product detail view (represented in prototype, not implemented here)."
    );
  }
});

cartListEl.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".cart-item-remove");
  if (!removeBtn) return;
  const id = Number(removeBtn.dataset.id);
  removeFromCart(id);
});

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    logEvent(
      "Error state: User attempted checkout with empty cart – show inline error near CTA."
    );
    return;
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  logEvent(
    `Simulated checkout success for ${totalItems} items. Capture satisfaction rating from user.`
  );
});

clearLogBtn.addEventListener("click", () => {
  logListEl.innerHTML = "";
});

startTestBtn.addEventListener("click", () => {
  testSessionActive = true;
  logEvent(
    "New validation session started. Ask user to complete 'browse, add items, and checkout' task."
  );
});

showErrorsBtn.addEventListener("click", () => {
  logEvent(
    "Facilitator triggered error‑state walkthrough (empty cart, out‑of‑stock, invalid checkout)."
  );
});

searchInput.addEventListener("input", (e) => {
  renderInventory(e.target.value);
});

// Init
renderInventory();
updateCartUI();
logEvent("Inventory loaded from simulated MySQL‑style table.");
