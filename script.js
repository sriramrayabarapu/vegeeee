// Initialize state
let cart = JSON.parse(localStorage.getItem("veggieCart")) || [];
let orderHistory = JSON.parse(localStorage.getItem("veggieHistory")) || [];

// Loader
window.addEventListener("load", () => {
    document.querySelector(".loader").classList.add("hide-loader");
    updateCartUI();
    renderHistory();
});

// Dark Mode
const themeBtn = document.getElementById("theme-toggle");
themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeBtn.innerText = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
});

// Sidebar
function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");
    sidebar.style.width = sidebar.style.width === "250px" ? "0" : "250px";
}

// Search
document.getElementById("searchInput").addEventListener("keyup", (e) => {
    const val = e.target.value.toLowerCase();
    document.querySelectorAll(".food-card").forEach(card => {
        const title = card.querySelector("h3").innerText.toLowerCase();
        card.style.display = title.includes(val) ? "block" : "none";
    });
});

// Filter with Active State
function filterFood(category) {
    document.querySelectorAll(".filter-buttons button").forEach(btn => {
        btn.classList.remove("active");
        if ((category === 'all' && btn.textContent === 'All') || 
            btn.textContent.toLowerCase() === category) {
            btn.classList.add("active");
        }
    });

    document.querySelectorAll(".food-card").forEach(card => {
        card.style.display = (category === 'all' || card.classList.contains(category)) ? "block" : "none";
    });
}

// Cart Functions
function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    saveCart();
    updateCartUI();
    showToast(`${name} added to cart!`);
}

function updateQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem("veggieCart", JSON.stringify(cart));
}

function updateCartUI() {
    const cartItems = document.getElementById("cart-items");
    const totalEl = document.getElementById("total");
    const countEl = document.getElementById("cart-count");

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Cart is Empty 🛒</p>';
        totalEl.innerText = "0";
        countEl.innerText = "0";
        return;
    }

    let total = 0;
    let count = 0;
    let html = "";

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        count += item.qty;
        html += `
            <div class="cart-item-row">
                <span>${item.name} (₹${item.price})</span>
                <div class="qty-controls">
                    <button onclick="updateQty(${index}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQty(${index}, 1)">+</button>
                </div>
                <span>₹${item.price * item.qty}</span>
            </div>
        `;
    });

    cartItems.innerHTML = html;
    totalEl.innerText = total;
    countEl.innerText = count;
}

// Favorites
function toggleFav(btn) {
    btn.classList.toggle("active");
    btn.innerText = btn.classList.contains("active") ? "💖" : "❤️";
}

// Checkout
function checkout() {
    const address = document.getElementById("address").value.trim();
    const payment = document.getElementById("payment").value;

    if (cart.length === 0) return alert("Your cart is empty!");
    if (!address) return alert("Please enter a delivery address!");

    const order = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        items: [...cart],
        total: document.getElementById("total").innerText,
        payment: payment,
        address: address
    };

    orderHistory.unshift(order);
    localStorage.setItem("veggieHistory", JSON.stringify(orderHistory));
    
    alert(`🎉 Order Placed Successfully!\n\nDelivery to: ${address}\nTotal: ₹${order.total}`);
    clearCart();
    renderHistory();
}

// History
function renderHistory() {
    const list = document.getElementById("history-list");
    
    if (orderHistory.length === 0) {
        list.innerHTML = '<p class="empty-msg">No orders placed yet.</p>';
        return;
    }

    let html = "";
    orderHistory.forEach(order => {
        html += `
            <div class="history-card">
                <p><strong>Order ID:</strong> #${order.id}</p>
                <p><strong>Date:</strong> ${order.date}</p>
                <p><strong>Address:</strong> ${order.address}</p>
                <p><strong>Total:</strong> ₹${order.total} (${order.payment})</p>
                <details>
                    <summary>View Items (${order.items.length})</summary>
                    <ul>
                        ${order.items.map(item => `<li>${item.name} × ${item.qty} - ₹${item.price * item.qty}</li>`).join('')}
                    </ul>
                </details>
            </div>
        `;
    });
    list.innerHTML = html;
}

// Toast
function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.innerText = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}