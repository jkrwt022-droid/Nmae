// State
let cart = JSON.parse(localStorage.getItem('namaa_cart')) || [];

// Constants
const formatPrice = (price) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(price);
};

// DOM Elements
const cartBadge = document.getElementById('cart-badge');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navLinks = document.getElementById('nav-links');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    setupMobileMenu();
    
    // Check if we are on the cart page
    if (document.getElementById('cart-items')) {
        renderCart();
    }
});

// Mobile Menu
function setupMobileMenu() {
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// Cart Functions
function addToCart(id, name, price, image) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, image, quantity: 1 });
    }
    
    saveCart();
    showNotification('تم إضافة المنتج للسلة بنجاح!', 'success');
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveCart();
        renderCart();
    }
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
}

function saveCart() {
    localStorage.setItem('namaa_cart', JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    if (cartBadge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;
        if (totalItems === 0) {
            cartBadge.style.display = 'none';
        } else {
            cartBadge.style.display = 'flex';
        }
    }
}

function renderCart() {
    const cartContainer = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');
    
    if (!cartContainer) return;

    cartContainer.innerHTML = '';
    let subtotal = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fas fa-shopping-cart" style="font-size: 48px; color: var(--border); margin-bottom: 20px; display: block;"></i>
                <p>السلة فارغة حالياً</p>
                <a href="products.html" class="btn" style="margin-top: 20px;">تصفح المنتجات</a>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = formatPrice(0);
        if (taxEl) taxEl.textContent = formatPrice(0);
        if (totalEl) totalEl.textContent = formatPrice(0);
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.name}</h4>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
            </div>
            <div class="quantity-control">
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)"><i class="fas fa-plus"></i></button>
                <span class="quantity-input">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)"><i class="fas fa-minus"></i></button>
            </div>
            <div class="cart-item-total" style="font-weight: 700; width: 100px; text-align: center;">
                ${formatPrice(itemTotal)}
            </div>
            <button class="remove-btn" onclick="removeFromCart('${item.id}')" title="حذف المنتح">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        cartContainer.appendChild(div);
    });

    const tax = subtotal * 0.15; // 15% VAT
    const total = subtotal + tax;

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (taxEl) taxEl.textContent = formatPrice(tax);
    if (totalEl) totalEl.textContent = formatPrice(total);
}

// Notification System
function showNotification(message, type = 'success') {
    const notif = document.createElement('div');
    notif.style.position = 'fixed';
    notif.style.bottom = '20px';
    notif.style.left = '20px';
    notif.style.backgroundColor = type === 'success' ? '#2ecc71' : '#e74c3c';
    notif.style.color = 'white';
    notif.style.padding = '15px 25px';
    notif.style.borderRadius = '8px';
    notif.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    notif.style.zIndex = '9999';
    notif.style.fontFamily = "'Cairo', sans-serif";
    notif.style.fontWeight = 'bold';
    notif.style.transform = 'translateY(100px)';
    notif.style.opacity = '0';
    notif.style.transition = 'all 0.3s ease';
    
    notif.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}" style="margin-left: 10px;"></i>
        ${message}
    `;

    document.body.appendChild(notif);

    // Animate in
    setTimeout(() => {
        notif.style.transform = 'translateY(0)';
        notif.style.opacity = '1';
    }, 10);

    // Remove after 3 seconds
    setTimeout(() => {
        notif.style.transform = 'translateY(100px)';
        notif.style.opacity = '0';
        setTimeout(() => {
            notif.remove();
        }, 300);
    }, 3000);
}
