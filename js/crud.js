// js/crud.js

const LOCAL_STORAGE_KEY = 'CAFU_MERCH_ITEMS'; 
const CART_STORAGE_KEY = 'CAFU_SHOPPING_CART';

// Initial data for 4 products (Inventory)
const INITIAL_PRODUCTS = [
    {
        id: 'merch-001',
        name: '922 Classics T-Shirt',
        price: '29.99',
        stock: 50,
        description: 'Premium cotton t-shirt with the 922 logo embroidered.',
        imageUrl: 'img/merch_922_camiseta.jpg' 
    },
    {
        id: 'merch-002',
        name: 'Vinyl Record "Me Muevo Con Dios"',
        price: '34.50',
        stock: 10,
        description: 'Limited edition vinyl of the latest album.',
        imageUrl: 'img/merch_mmcd_vinilo.jpg' 
    },
    {
        id: 'merch-003',
        name: 'Tunnel Vision Hoodie',
        price: '59.90',
        stock: 30,
        description: 'Oversized black hoodie with Tunnel Vision inspired graphic.',
        imageUrl: 'img/merch_vt_sudadera.jpg' 
    },
    {
        id: 'merch-004',
        name: 'Canarias Sticker Set',
        price: '9.95',
        stock: 100,
        description: 'Pack of high-quality stickers with Canary Islands and Cafuné motifs.',
        imageUrl: 'img/merch_stickers.jpg' 
    }
];

// ===================================
// INVENTORY LOGIC (CRUD C, R, U, D)
// ===================================

function getProducts() {
    let products = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (products) {
        return JSON.parse(products);
    } else {
        // Initialize and save if not found in Local Storage
        saveProducts(INITIAL_PRODUCTS);
        return INITIAL_PRODUCTS;
    }
}

function saveProducts(products) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
}

function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

// R - READ (Main Store)
function loadProductList() {
    const productListContainer = document.getElementById('product-list');
    if (!productListContainer) return;

    const products = getProducts();
    productListContainer.innerHTML = '';

    products.forEach(product => {
        if (product.stock <= 0) return; // Do not show out-of-stock products
        
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        productCard.innerHTML = `
            <img class="product-image" src="${product.imageUrl}" alt="Image of ${product.name}">
            <div class="card-content">
                <h3>${product.name}</h3>
                <p class="product-price">${product.price} €</p>
                <p class="product-description-short">${product.description.substring(0, 70)}...</p>
                
                <button onclick="addToCart('${product.id}')" class="crud-button add-to-cart-button">
                    Add to Cart <i class="fas fa-shopping-cart"></i>
                </button>
            </div>
        `;
        productListContainer.appendChild(productCard);
    });
}

// C & U (Admin Form)
function saveProduct() {
    const productId = document.getElementById('product-id').value;
    const productName = document.getElementById('product-name').value.trim();
    const productPrice = parseFloat(document.getElementById('product-price').value);
    const productStock = parseInt(document.getElementById('product-stock').value);
    const productDescription = document.getElementById('product-description').value.trim();
    const productImageUrl = document.getElementById('product-image-url').value.trim();
    
    const productData = {
        id: productId || generateUniqueId(),
        name: productName,
        price: productPrice.toFixed(2),
        stock: productStock,
        description: productDescription,
        imageUrl: productImageUrl || 'img/default.jpg'
    };

    let products = getProducts();

    if (productId) {
        // Update (U) existing product
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products[index] = productData;
        }
        alert('Product updated successfully.');
    } else {
        // Create (C) new product
        products.push(productData);
        alert('New product added successfully.');
    }

    saveProducts(products);
    // Redirect to the main merch page after saving
    window.location.href = 'merch.html'; 
}

function initializeManagementPage() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    const formTitle = document.getElementById('form-title');
    const submitButton = document.getElementById('submit-button');
    
    if (document.getElementById('admin-product-list')) {
        loadAdminList(); // Load the administration list
    }
    
    if (productId) {
        // Load data for editing
        const products = getProducts();
        const productToEdit = products.find(p => p.id === productId);

        if (productToEdit) {
            formTitle.textContent = 'Edit Product';
            submitButton.textContent = 'Update Product';
            document.getElementById('product-id').value = productToEdit.id;
            document.getElementById('product-name').value = productToEdit.name;
            document.getElementById('product-price').value = productToEdit.price;
            document.getElementById('product-stock').value = productToEdit.stock;
            document.getElementById('product-description').value = productToEdit.description;
            document.getElementById('product-image-url').value = productToEdit.imageUrl;
        } else {
            alert('Product not found.');
            window.location.href = 'management.html'; 
        }
    } else {
        // Setup for adding a new product
        formTitle.textContent = 'Add New Product';
        submitButton.textContent = 'Save Product';
    }
}

// D - DELETE (Admin List)
function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    let products = getProducts();
    // Filter out the product to be deleted
    products = products.filter(product => product.id !== productId);

    saveProducts(products);
    loadAdminList(); // Reload the administration list
}

function redirectToEdit(productId) {
    window.location.href = `management.html?id=${productId}`;
}

// R - READ (Administration List on management.html)
function loadAdminList() {
    const adminListContainer = document.getElementById('admin-product-list');
    if (!adminListContainer) return;

    const products = getProducts();
    adminListContainer.innerHTML = '<h2>Current Inventory:</h2>';

    products.forEach(product => {
        const adminItem = document.createElement('div');
        adminItem.className = 'admin-item';
        adminItem.innerHTML = `
            <span>${product.name} (${product.stock} units)</span>
            <div class="card-actions">
                <button onclick="redirectToEdit('${product.id}')" class="crud-button edit-button">Edit</button>
                <button onclick="deleteProduct('${product.id}')" class="crud-button delete-button">Delete</button>
            </div>
        `;
        adminListContainer.appendChild(adminItem);
    });
}


// ===================================
// CART LOGIC
// ===================================

function getCartItems() {
    const itemsJson = localStorage.getItem(CART_STORAGE_KEY);
    return itemsJson ? JSON.parse(itemsJson) : [];
}

function saveCart(cartItems) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
}

function addToCart(productId) {
    const inventory = getProducts(); 
    const productToAdd = inventory.find(p => p.id === productId);
    
    if (!productToAdd || productToAdd.stock <= 0) {
        alert("Product out of stock!");
        return;
    }

    let cart = getCartItems();
    const existingItemIndex = cart.findIndex(item => item.id === productId);

    if (existingItemIndex !== -1) {
        // Item exists, check stock before increasing quantity
        if (cart[existingItemIndex].quantity < productToAdd.stock) {
             cart[existingItemIndex].quantity += 1;
        } else {
             alert(`You cannot add more than ${productToAdd.stock} units from the inventory.`);
             return;
        }
    } else {
        // Item is new to the cart
        cart.push({
            id: productToAdd.id,
            name: productToAdd.name,
            price: parseFloat(productToAdd.price),
            imageUrl: productToAdd.imageUrl,
            quantity: 1
        });
    }

    saveCart(cart);
    alert(`"${productToAdd.name}" added to cart! Total: ${cart.find(item => item.id === productId)?.quantity}`);
}

function updateCartQuantity(productId, change) {
    let cart = getCartItems();
    const index = cart.findIndex(item => item.id === productId);

    if (index !== -1) {
        if (change === 0 || cart[index].quantity + change <= 0) {
            cart.splice(index, 1); // Remove if quantity reaches 0 or change is 0 (delete button)
        } else {
            // Check stock limit before increasing
            const inventory = getProducts().find(p => p.id === productId);
            if (inventory && cart[index].quantity + change > inventory.stock) {
                alert(`Insufficient stock. Limit: ${inventory.stock}`);
                return;
            }
            cart[index].quantity += change;
        }
        
        saveCart(cart);
        loadCartView(); // Reload the cart display
    }
}

function clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    loadCartView();
}

function loadCartView() {
    const cartItems = getCartItems();
    const cartListContainer = document.getElementById('cart-list');
    const cartSummaryBox = document.getElementById('cart-summary');
    let total = 0;

    if (!cartListContainer || !cartSummaryBox) return;

    cartListContainer.innerHTML = '';

    if (cartItems.length === 0) {
        cartListContainer.innerHTML = '<p class="no-items">Your cart is empty. Add some products!</p>';
        cartSummaryBox.innerHTML = '';
        return;
    }

    cartItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        cartItemDiv.innerHTML = `
            <img class="cart-item-image" src="${item.imageUrl}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>Price: ${item.price.toFixed(2)} €</p>
            </div>
            <div class="cart-item-actions">
                <button onclick="updateCartQuantity('${item.id}', -1)" class="cart-qty-button">-</button>
                <span class="cart-quantity">${item.quantity}</span>
                <button onclick="updateCartQuantity('${item.id}', 1)" class="cart-qty-button">+</button>
                <button onclick="updateCartQuantity('${item.id}', 0)" class="cart-remove-button"><i class="fas fa-trash"></i></button>
            </div>
        `;
        cartListContainer.appendChild(cartItemDiv);
    });

    // Display the summary
    cartSummaryBox.innerHTML = `
        <h3>TOTAL: ${total.toFixed(2)} €</h3>
        <button class="crud-action-button" onclick="alert('Processing payment of ${total.toFixed(2)} €'); clearCart();">
            Proceed to Checkout
        </button>
    `;
}


// ===================================
// INITIALIZATION
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // If the page has the product list container, load it (merch.html)
    if (document.getElementById('product-list')) {
        loadProductList();
    }
    
    // If the page has the management form, initialize it (management.html)
    if (document.getElementById('merch-form')) {
        initializeManagementPage(); 
    }
});