// Global Variables
let cart = [];
let products = [];
let searchHistory = [];
let currentUser = null;
let orders = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadCategories();
    loadOrders();
    initializeSearch();
    checkCookieConsent();
    loadCartFromStorage();
    updateCartCount();
    initializePaymentMethods();
});

// ==================== PRODUCTS MANAGEMENT ====================
function loadProducts() {
    // Sample products data - In production, this would come from an API
    products = [
        {
            id: 1,
            name: "Smartphone XYZ Pro",
            price: 2499.99,
            installment: "12x de R$ 208,33",
            image: "https://via.placeholder.com/300x200/00a8ff/ffffff?text=Smartphone",
            category: "eletronicos",
            supplier: "TechDistribuidora",
            stock: 50
        },
        {
            id: 2,
            name: "Fone de Ouvido Bluetooth",
            price: 299.99,
            installment: "6x de R$ 49,99",
            image: "https://via.placeholder.com/300x200/ffd700/000000?text=Fone",
            category: "eletronicos",
            supplier: "AudioTech",
            stock: 100
        },
        {
            id: 3,
            name: "Relógio Inteligente",
            price: 899.99,
            installment: "10x de R$ 89,99",
            image: "https://via.placeholder.com/300x200/00a8ff/ffffff?text=Relogio",
            category: "eletronicos",
            supplier: "WearableTech",
            stock: 30
        }
    ];
    
    displayProducts(products);
    updateERPPTable();
}

function displayProducts(productsToShow) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <h4 class="product-title">${product.name}</h4>
            <div class="product-price">R$ ${product.price.toFixed(2)}</div>
            <div class="product-installment">${product.installment}</div>
            <button class="add-to-cart" onclick="addToCart(${product.id})">
                <i class="fas fa-cart-plus"></i> Adicionar ao carrinho
            </button>
        </div>
    `;
    return card;
}

// ==================== CATEGORIES ====================
function loadCategories() {
    const categories = [
        { id: 1, name: "Eletrônicos", icon: "fas fa-mobile-alt" },
        { id: 2, name: "Moda", icon: "fas fa-tshirt" },
        { id: 3, name: "Casa", icon: "fas fa-home" },
        { id: 4, name: "Esportes", icon: "fas fa-futbol" },
        { id: 5, name: "Livros", icon: "fas fa-book" },
        { id: 6, name: "Brinquedos", icon: "fas fa-gamepad" }
    ];
    
    const categoryGrid = document.getElementById('categoryGrid');
    if (!categoryGrid) return;
    
    categoryGrid.innerHTML = '';
    categories.forEach(category => {
        const categoryCard = document.createElement('div');
        categoryCard.className = 'category-card';
        categoryCard.onclick = () => filterByCategory(category.name);
        categoryCard.innerHTML = `
            <i class="${category.icon}"></i>
            <span>${category.name}</span>
        `;
        categoryGrid.appendChild(categoryCard);
    });
}

function filterByCategory(category) {
    const filtered = products.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
    );
    displayProducts(filtered);
}

// ==================== SEARCH WITH SUGGESTIONS ====================
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const suggestionsBox = document.getElementById('suggestionsBox');
    
    if (!searchInput) return;
    
    // Load search history from cookies
    loadSearchHistory();
    
    searchInput.addEventListener('input', debounce(function(e) {
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length < 2) {
            suggestionsBox.classList.remove('active');
            return;
        }
        
        // Get suggestions from products and search history
        const productSuggestions = products.filter(p => 
            p.name.toLowerCase().includes(query)
        ).slice(0, 5);
        
        const historySuggestions = searchHistory.filter(h => 
            h.toLowerCase().includes(query)
        ).map(h => ({ name: h, isHistory: true }));
        
        displaySuggestions([...historySuggestions, ...productSuggestions], suggestionsBox);
    }, 300));
    
    // Close suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
            suggestionsBox.classList.remove('active');
        }
    });
}

function displaySuggestions(suggestions, box) {
    if (suggestions.length === 0) {
        box.classList.remove('active');
        return;
    }
    
    box.innerHTML = '';
    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        
        if (suggestion.isHistory) {
            item.innerHTML = `
                <i class="fas fa-history" style="color: var(--dark-gray);"></i>
                <span>${suggestion.name}</span>
            `;
        } else {
            item.innerHTML = `
                <img src="${suggestion.image}" alt="${suggestion.name}">
                <div>
                    <strong>${suggestion.name}</strong>
                    <br>
                    <small>R$ ${suggestion.price.toFixed(2)}</small>
                </div>
            `;
        }
        
        item.onclick = () => {
            if (suggestion.isHistory) {
                document.getElementById('searchInput').value = suggestion.name;
                searchProducts(suggestion.name);
            } else {
                window.location.href = `#product-${suggestion.id}`;
            }
            box.classList.remove('active');
        };
        
        box.appendChild(item);
    });
    
    box.classList.add('active');
}

function searchProducts(query) {
    const results = products.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase())
    );
    displayProducts(results);
    
    // Save to search history
    if (!searchHistory.includes(query)) {
        searchHistory.unshift(query);
        if (searchHistory.length > 10) searchHistory.pop();
        saveSearchHistory();
    }
}

// ==================== CART MANAGEMENT ====================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartCount();
    saveCartToStorage();
    showNotification('Produto adicionado ao carrinho!', 'success');
}

function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    cartSidebar.classList.toggle('active');
    displayCartItems();
}

function displayCartItems() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Seu carrinho está vazio</p>';
        cartTotal.textContent = 'R$ 0,00';
        return;
    }
    
    let total = 0;
    cartItems.innerHTML = '';
    
    cart.forEach(item => {
        total += item.price * item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    <button onclick="removeFromCart(${item.id})" style="background: #dc3545; color: white;">×</button>
                </div>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = `R$ ${total.toFixed(2)}`;
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity = newQuantity;
        updateCartCount();
        saveCartToStorage();
        displayCartItems();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    saveCartToStorage();
    displayCartItems();
    showNotification('Produto removido do carrinho', 'info');
}

// ==================== CHECKOUT & PAYMENTS ====================
function initializePaymentMethods() {
    // Check if Google Pay is available
    if (window.google && google.payments && google.payments.api) {
        setupGooglePay();
    }
}

function setupGooglePay() {
    // Google Pay configuration
    const googlePayClient = new google.payments.api.PaymentsClient({
        environment: 'TEST' // Change to 'PRODUCTION' for live
    });
    
    const paymentDataRequest = {
        apiVersion: 2,
        apiVersionMinor: 0,
        allowedPaymentMethods: [{
            type: 'CARD',
            parameters: {
                allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
                allowedCardNetworks: ['MASTERCARD', 'VISA']
            },
            tokenizationSpecification: {
                type: 'PAYMENT_GATEWAY',
                parameters: {
                    'gateway': 'example',
                    'gatewayMerchantId': 'exampleMerchantId'
                }
            }
        }],
        merchantInfo: {
            merchantId: '01234567890123456789',
            merchantName: 'DropMaster'
        },
        transactionInfo: {
            totalPriceStatus: 'FINAL',
            totalPriceLabel: 'Total',
            totalPrice: calculateCartTotal().toString(),
            currencyCode: 'BRL',
            countryCode: 'BR'
        }
    };
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Seu carrinho está vazio!', 'warning');
        return;
    }
    
    const total = calculateCartTotal();
    
    // Show payment modal
    showPaymentModal(total);
}

function calculateCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function showPaymentModal(total) {
    const modal = document.createElement('div');
    modal.className = 'payment-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Escolha a forma de pagamento</h3>
            <p>Total: R$ ${total.toFixed(2)}</p>
            <div class="payment-options">
                <button onclick="processPayment('googlepay')">
                    <i class="fab fa-google-pay"></i> Google Pay
                </button>
                <button onclick="processPayment('applepay')">
                    <i class="fab fa-apple-pay"></i> Apple Pay
                </button>
                <button onclick="processPayment('pix')">
                    <i class="fab fa-pix"></i> PIX
                </button>
                <button onclick="processPayment('card')">
                    <i class="fas fa-credit-card"></i> Cartão
                </button>
                <button onclick="processPayment('boleto')">
                    <i class="fas fa-barcode"></i> Boleto
                </button>
            </div>
            <button class="close-modal" onclick="closeModal(this)">Fechar</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function processPayment(method) {
    // Simulate payment processing
    showNotification(`Processando pagamento via ${method}...`, 'info');
    
    setTimeout(() => {
        // Create order
        const order = {
            id: generateOrderId(),
            date: new Date().toISOString(),
            items: [...cart],
            total: calculateCartTotal(),
            paymentMethod: method,
            status: 'pending',
            customer: currentUser || { name: 'Cliente Visitante' }
        };
        
        orders.push(order);
        updateERPOrders();
        
        // Clear cart
        cart = [];
        updateCartCount();
        saveCartToStorage();
        
        // Close modals
        document.querySelectorAll('.payment-modal').forEach(m => m.remove());
        document.getElementById('cartSidebar').classList.remove('active');
        
        showNotification('Pedido realizado com sucesso!', 'success');
    }, 2000);
}

// ==================== ERP DASHBOARD ====================
function toggleDashboard() {
    const customerView = document.getElementById('customerView');
    const dashboardView = document.getElementById('dashboardView');
    
    customerView.classList.toggle('active');
    dashboardView.classList.toggle('active');
    
    if (dashboardView.classList.contains('active')) {
        updateDashboardData();
    }
}

function switchDashboardTab(tabName) {
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu li').forEach(li => {
        li.classList.remove('active');
    });
    event.target.closest('li').classList.add('active');
    
    // Show selected tab
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
}

function updateDashboardData() {
    // Update stats
    document.getElementById('todaySales').textContent = 
        `R$ ${calculateTodaySales().toFixed(2)}`;
    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('totalCustomers').textContent = 
        new Set(orders.map(o => o.customer?.name)).size;
    document.getElementById('totalProducts').textContent = products.length;
    
    // Update recent orders
    updateRecentOrders();
}

function calculateTodaySales() {
    const today = new Date().toDateString();
    return orders
        .filter(o => new Date(o.date).toDateString() === today)
        .reduce((total, o) => total + o.total, 0);
}

function updateRecentOrders() {
    const tbody = document.getElementById('recentOrdersTable');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    orders.slice(0, 5).forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.customer?.name || 'Cliente Visitante'}</td>
            <td>${order.items.length} itens</td>
            <td>R$ ${order.total.toFixed(2)}</td>
            <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function updateERPPTable() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>R$ ${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>${product.supplier}</td>
            <td>
                <button class="btn-edit" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showAddProductModal() {
    // Implementation for adding product
    alert('Modal para adicionar produto (a ser implementado)');
}

function editProduct(id) {
    alert(`Editar produto ${id} (a ser implementado)`);
}

function deleteProduct(id) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        products = products.filter(p => p.id !== id);
        updateERPPTable();
        showNotification('Produto excluído com sucesso!', 'success');
    }
}

function updateERPOrders() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
            <td>${order.customer?.name || 'Cliente Visitante'}</td>
            <td>R$ ${order.total.toFixed(2)}</td>
            <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
            <td>
                <button class="btn-edit" onclick="updateOrderStatus('${order.id}')">
                    Atualizar Status
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Pendente',
        'processing': 'Processando',
        'shipped': 'Enviado',
        'delivered': 'Entregue'
    };
    return statusMap[status] || status;
}

function updateOrderStatus(orderId) {
    const newStatus = prompt('Novo status (pending/processing/shipped/delivered):');
    if (newStatus) {
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            updateERPOrders();
            showNotification('Status atualizado!', 'success');
        }
    }
}

// ==================== COOKIES & STORAGE ====================
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Also save to cookies for server-side
    document.cookie = `cart=${JSON.stringify(cart)}; path=/; max-age=86400`;
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveSearchHistory() {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    document.cookie = `searchHistory=${JSON.stringify(searchHistory)}; path=/; max-age=86400`;
}

function loadSearchHistory() {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
        searchHistory = JSON.parse(saved);
    }
}

function checkCookieConsent() {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
        setTimeout(() => {
            document.getElementById('cookieConsent').classList.add('show');
        }, 1000);
    }
}

function acceptCookies() {
    localStorage.setItem('cookieConsent', 'accepted');
    document.cookie = 'cookieConsent=accepted; path=/; max-age=31536000';
    document.getElementById('cookieCo