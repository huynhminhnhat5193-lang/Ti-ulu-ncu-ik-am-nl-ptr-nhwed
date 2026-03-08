// ================= DATA =================
const foods = [
  { name: "Pizza", price: 120000, category: "Fast Food", image: "images/pizza.jpg" },
  { name: "Burger", price: 90000, category: "Fast Food", image: "images/burger.jpg" },
  { name: "Phở", price: 50000, category: "Vietnamese", image: "images/pho.jpg" },
  { name: "Sushi", price: 150000, category: "Japanese", image: "images/sushi.jpg" },
  { name: "Trà sữa", price: 45000, category: "Drink", image: "images/trasua.jpg" },
  { name: "Coca Cola", price: 20000, category: "Drink", image: "images/cocacola.jpg" }
];

// ================= DOM =================
const foodList = document.getElementById("foodList");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");

const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

const checkoutModal = document.getElementById("checkoutModal");
const toast = document.getElementById("toast");

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];

// ================= SAVE =================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function saveOrders() {
  localStorage.setItem("orders", JSON.stringify(orders));
}

// ================= TOAST =================
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// ================= RENDER FOODS =================
function renderFoods(list) {
  foodList.innerHTML = "";

  list.forEach(food => {
    const div = document.createElement("div");
    div.className = "food-card";

    div.innerHTML = `
      <img src="${food.image}">
      <div class="food-info">
        <h4>${food.name}</h4>
        <p>${food.price.toLocaleString()} VNĐ</p>
        <button class="add-btn">Thêm vào giỏ</button>
      </div>
    `;

    div.querySelector(".add-btn").addEventListener("click", () => {
      addToCart(food);
      showToast("Đã thêm vào giỏ 🛒");
    });

    foodList.appendChild(div);
  });
}

// ================= CATEGORY =================
function renderCategories() {
  const categories = [...new Set(foods.map(f => f.category))];
  categoryList.innerHTML = "";

  categories.forEach(cat => {
    categoryList.innerHTML += `
      <label><input type="checkbox" value="${cat}"> ${cat}</label>
    `;
  });
}

// ================= FILTER =================
function filterFoods() {
  const key = searchInput.value.toLowerCase();
  const checked = [...categoryList.querySelectorAll("input:checked")]
    .map(i => i.value);

  const result = foods.filter(f =>
    f.name.toLowerCase().includes(key) &&
    (checked.length === 0 || checked.includes(f.category))
  );

  renderFoods(result);
}

// ================= CART =================
function addToCart(food) {
  const existing = cart.find(item => item.name === food.name);

  if (existing) existing.quantity++;
  else cart.push({ ...food, quantity: 1 });

  updateCart();
}

function updateCart() {
  const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  cartCount.textContent = totalCount;

  let totalPrice = 0;
  cartItems.innerHTML = "";

  cart.forEach(item => {
    totalPrice += item.price * item.quantity;

    cartItems.innerHTML += `
      <div class="cart-item">
        <p><b>${item.name}</b></p>
        <div class="qty">
          <button onclick="changeQty('${item.name}',-1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty('${item.name}',1)">+</button>
          <button onclick="removeItem('${item.name}')">❌</button>
        </div>
      </div>
      <hr>
    `;
  });

  cartTotal.textContent = "Tổng: " + totalPrice.toLocaleString() + " VNĐ";
  saveCart();
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  item.quantity += delta;

  if (item.quantity <= 0)
    cart = cart.filter(i => i.name !== name);

  updateCart();
}

function removeItem(name) {
  cart = cart.filter(i => i.name !== name);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

// ================= CHECKOUT =================
function openCheckout() {
  if (cart.length === 0) {
    alert("Giỏ hàng trống!");
    return;
  }
  checkoutModal.style.display = "flex";
}

function closeCheckout() {
  checkoutModal.style.display = "none";
}

function submitOrder() {
  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const address = document.getElementById("customerAddress").value;

  if (!name || !phone || !address) {
    alert("Vui lòng nhập đầy đủ thông tin!");
    return;
  }

  const order = {
    customer: { name, phone, address },
    items: cart,
    date: new Date().toLocaleString()
  };

  orders.push(order);
  saveOrders();

  alert("Đặt hàng thành công 🎉");
  clearCart();
  closeCheckout();
}

// ================= CART TOGGLE =================
document.querySelector(".cart").addEventListener("click", () => {
  cartSidebar.classList.add("active");
  cartOverlay.classList.add("active");
});

cartOverlay.addEventListener("click", () => {
  cartSidebar.classList.remove("active");
  cartOverlay.classList.remove("active");
});

// ================= DARK MODE =================
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

// ================= EVENTS =================
searchInput.addEventListener("input", filterFoods);
categoryList.addEventListener("change", filterFoods);

// ================= INIT =================
renderCategories();
renderFoods(foods);
updateCart();