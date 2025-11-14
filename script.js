// Global variables
let cart = [];
let currentUser = null;
let products = [
    {
        id: 1,
        name: "Record Paper",
        price: 10,
        description: "7 sheets of record paper",
        icon: "fas fa-file-alt",
        category: "paper"
    },
    {
        id: 2,
        name: "Blue Pen",
        price: 10,
        description: "Smooth writing blue pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 3,
        name: "Black Pen",
        price: 10,
        description: "Smooth writing black pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 4,
        name: "Red Pen",
        price: 10,
        description: "Smooth writing red pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 5,
        name: "Gel Pen",
        price: 15,
        description: "Premium gel pen for smooth writing",
        icon: "fas fa-pen-fancy",
        category: "writing"
    },
    {
        id: 6,
        name: "Scale",
        price: 10,
        description: "15cm plastic scale",
        icon: "fas fa-ruler",
        category: "tools"
    },
    {
        id: 7,
        name: "Eraser",
        price: 5,
        description: "Soft white eraser",
        icon: "fas fa-eraser",
        category: "writing"
    },
    {
        id: 8,
        name: "Pencil",
        price: 5,
        description: "HB pencil with eraser",
        icon: "fas fa-pencil-alt",
        category: "writing"
    },
    {
        id: 9,
        name: "Sharpener",
        price: 8,
        description: "Metal pencil sharpener",
        icon: "fas fa-cut",
        category: "tools"
    },
    {
        id: 10,
        name: "Stapler",
        price: 25,
        description: "Mini stapler with pins",
        icon: "fas fa-thumbtack",
        category: "tools"
    },
    {
        id: 11,
        name: "Sticky Notes",
        price: 20,
        description: "Pack of 100 sticky notes",
        icon: "fas fa-sticky-note",
        category: "paper"
    },
    {
        id: 12,
        name: "Notebook",
        price: 30,
        description: "100 pages spiral notebook",
        icon: "fas fa-book",
        category: "paper"
    }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeDefaultAdmin();
    loadProducts();
    updateCartCount();
    setMinDate();
    setupEventListeners();
    checkAuthStatus();
    
    // Ensure student login form is properly set up (backup)
    setTimeout(function() {
        const studentLoginForm = document.getElementById('student-login-form');
        if (studentLoginForm && !studentLoginForm.hasAttribute('data-listener-attached')) {
            studentLoginForm.setAttribute('data-listener-attached', 'true');
            studentLoginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                e.stopPropagation();
                handleStudentLogin();
                return false;
            });
        }
    }, 100);
});

// Initialize default admin account
function initializeDefaultAdmin() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Remove any old admin accounts
    const filteredUsers = users.filter(u => u.role !== 'admin');
    
    // Check if admin with correct email exists
    const adminExists = users.find(u => u.role === 'admin' && u.email === 'admin123@gmail.com');
    
    if (!adminExists) {
        // Create new admin account
        const defaultAdmin = {
            id: 'admin-001',
            name: 'Admin',
            email: 'admin123@gmail.com',
            studentId: 'ADMIN001',
            phone: '9999999999',
            password: '123456', // In production, this should be hashed
            role: 'admin',
            createdAt: new Date().toISOString()
        };
        filteredUsers.push(defaultAdmin);
        localStorage.setItem('users', JSON.stringify(filteredUsers));
    } else {
        // Update existing admin password and ensure correct email
        adminExists.email = 'admin123@gmail.com';
        adminExists.password = '123456';
        filteredUsers.push(adminExists);
        localStorage.setItem('users', JSON.stringify(filteredUsers));
    }
}

// Set minimum date for pickup (today)
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pickup-date').min = today;
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });
            
            // Update active nav link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Printing form calculations
    document.getElementById('copies').addEventListener('input', calculatePrintCost);
    document.getElementById('print-type').addEventListener('change', calculatePrintCost);
    document.getElementById('paper-size').addEventListener('change', calculatePrintCost);

    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.style.display = 'none';
            // Reset error messages when closing modals
            if (modal.id === 'student-login-modal') {
                document.getElementById('student-login-error').style.display = 'none';
            } else if (modal.id === 'admin-login-modal') {
                document.getElementById('admin-login-error').style.display = 'none';
            } else if (modal.id === 'signup-modal') {
                document.getElementById('signup-error').style.display = 'none';
            }
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
            // Reset error messages when closing modals
            if (e.target.id === 'student-login-modal') {
                document.getElementById('student-login-error').style.display = 'none';
            } else if (e.target.id === 'admin-login-modal') {
                document.getElementById('admin-login-error').style.display = 'none';
            } else if (e.target.id === 'signup-modal') {
                document.getElementById('signup-error').style.display = 'none';
            }
        }
    });

    // Checkout form submission
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        placeOrder();
    });

    // Student login form submission
    const studentLoginForm = document.getElementById('student-login-form');
    if (studentLoginForm) {
        studentLoginForm.setAttribute('data-listener-attached', 'true');
        studentLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            e.stopPropagation();
            handleStudentLogin();
            return false;
        });
    }

    // Admin login form submission
    document.getElementById('admin-login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        handleAdminLogin();
    });

    // Signup form submission
    document.getElementById('signup-form').addEventListener('submit', function(e) {
        e.preventDefault();
        handleSignup();
    });
}

// Load products into the grid
function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <i class="${product.icon}"></i>
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <div class="product-price">₹${product.price}</div>
            <p class="product-description">${product.description}</p>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="decreaseQuantity(${product.id})">-</button>
                <span class="quantity-display" id="qty-${product.id}">0</span>
                <button class="quantity-btn" onclick="increaseQuantity(${product.id})">+</button>
            </div>
            <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `;
    return card;
}

// Quantity controls
function increaseQuantity(productId) {
    const display = document.getElementById(`qty-${productId}`);
    let quantity = parseInt(display.textContent) || 0;
    display.textContent = quantity + 1;
}

function decreaseQuantity(productId) {
    const display = document.getElementById(`qty-${productId}`);
    let quantity = parseInt(display.textContent) || 0;
    if (quantity > 0) {
        display.textContent = quantity - 1;
    }
}

// Add product to cart
function addToCart(productId = null) {
    if (productId) {
        // Add stationary product
        const product = products.find(p => p.id === productId);
        const quantity = parseInt(document.getElementById(`qty-${productId}`).textContent) || 0;
        
        if (quantity > 0) {
            const existingItem = cart.find(item => item.id === productId && item.type === 'product');
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: productId,
                    name: product.name,
                    price: product.price,
                    quantity: quantity,
                    type: 'product'
                });
            }
            
            // Reset quantity display
            document.getElementById(`qty-${productId}`).textContent = '0';
            updateCartCount();
            updateCartDisplay();
            showNotification(`${product.name} added to cart!`);
        }
    } else {
        // Add printing service
        const fileInput = document.getElementById('document-upload');
        const copies = parseInt(document.getElementById('copies').value);
        const printType = document.getElementById('print-type').value;
        const paperSize = document.getElementById('paper-size').value;
        
        if (!fileInput.files[0]) {
            showNotification('Please select a document to print', 'error');
            return;
        }
        
        if (copies <= 0) {
            showNotification('Please enter a valid number of copies', 'error');
            return;
        }
        
        const fileName = fileInput.files[0].name;
        const totalCost = calculatePrintCost();
        
        cart.push({
            id: Date.now(),
            name: `Printing: ${fileName}`,
            price: totalCost,
            quantity: 1,
            type: 'printing',
            details: {
                fileName: fileName,
                copies: copies,
                printType: printType,
                paperSize: paperSize,
                file: fileInput.files[0]
            }
        });
        
        // Reset form
        fileInput.value = '';
        document.getElementById('copies').value = '1';
        updateCartCount();
        updateCartDisplay();
        showNotification('Printing job added to cart!');
    }
}

// Calculate printing cost
function calculatePrintCost() {
    const copies = parseInt(document.getElementById('copies').value) || 0;
    const printType = document.getElementById('print-type').value;
    const paperSize = document.getElementById('paper-size').value;
    
    let costPerPage = 0;
    
    // Base cost per page
    if (printType === 'black-white') {
        costPerPage = 2;
    } else if (printType === 'color') {
        costPerPage = 5;
    }
    
    // Additional cost for A3 size
    if (paperSize === 'a3') {
        costPerPage += 3;
    }
    
    const totalCost = costPerPage * copies;
    document.getElementById('print-cost').textContent = `Total Cost: ₹${totalCost}`;
    
    return totalCost;
}

// Update cart count
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #6c757d;">Your cart is empty</p>';
        updateCartSummary();
        return;
    }
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        if (item.type === 'printing') {
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Copies: ${item.details.copies} | Type: ${item.details.printType} | Size: ${item.details.paperSize}</p>
                </div>
                <div class="cart-item-price">₹${item.price}</div>
                <button class="btn btn-secondary" onclick="removeFromCart(${index})">Remove</button>
            `;
        } else {
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Quantity: ${item.quantity}</p>
                </div>
                <div class="cart-item-price">₹${item.price * item.quantity}</div>
                <button class="btn btn-secondary" onclick="removeFromCart(${index})">Remove</button>
            `;
        }
        
        cartItems.appendChild(cartItem);
    });
    
    updateCartSummary();
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    updateCartDisplay();
    showNotification('Item removed from cart');
}

// Update cart summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => {
        if (item.type === 'printing') {
            return sum + item.price;
        } else {
            return sum + (item.price * item.quantity);
        }
    }, 0);
    
    document.getElementById('subtotal').textContent = `₹${subtotal}`;
    document.getElementById('total').textContent = `₹${subtotal}`;
}

// Authentication Functions
function checkAuthStatus() {
    const session = localStorage.getItem('currentSession');
    if (session) {
        const sessionData = JSON.parse(session);
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === sessionData.email);
        
        if (user) {
            currentUser = user;
            updateAuthUI();
            // Pre-fill checkout form with user data (only for students)
            if (user.role === 'student' && document.getElementById('student-name')) {
                document.getElementById('student-name').value = user.name;
                document.getElementById('student-id').value = user.studentId;
                document.getElementById('phone').value = user.phone;
            }
        } else {
            localStorage.removeItem('currentSession');
        }
    } else {
        updateAuthUI();
    }
}

function updateAuthUI() {
    const authButtons = document.getElementById('auth-buttons');
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    const userRole = document.getElementById('user-role');
    
    if (currentUser) {
        authButtons.style.display = 'none';
        userInfo.style.display = 'flex';
        userName.textContent = currentUser.name;
        
        // Display role badge
        if (currentUser.role === 'admin') {
            userRole.textContent = 'Admin';
            userRole.className = 'user-role admin-badge';
        } else {
            userRole.textContent = 'Student';
            userRole.className = 'user-role student-badge';
        }
        
        // Show/hide admin features if needed
        if (currentUser.role === 'admin') {
            // Show admin dashboard
            document.getElementById('admin-dashboard').style.display = 'block';
            // Show admin nav link
            document.getElementById('nav-admin').style.display = 'inline-block';
            // Hide regular sections for admin
            document.getElementById('products').style.display = 'none';
            document.getElementById('printing').style.display = 'none';
            document.getElementById('cart').style.display = 'none';
            // Hide regular nav links
            document.getElementById('nav-products').style.display = 'none';
            document.getElementById('nav-printing').style.display = 'none';
            document.getElementById('nav-cart').style.display = 'none';
            // Load admin orders
            loadAdminOrders();
        } else {
            // Hide admin dashboard for students
            document.getElementById('admin-dashboard').style.display = 'none';
            // Hide admin nav link
            document.getElementById('nav-admin').style.display = 'none';
            // Show regular sections
            document.getElementById('products').style.display = 'block';
            document.getElementById('printing').style.display = 'block';
            document.getElementById('cart').style.display = 'block';
            // Show regular nav links
            document.getElementById('nav-products').style.display = 'inline-block';
            document.getElementById('nav-printing').style.display = 'inline-block';
            document.getElementById('nav-cart').style.display = 'inline-block';
            // Check for notifications when student is logged in
            checkStudentNotifications();
        }
    } else {
        authButtons.style.display = 'flex';
        userInfo.style.display = 'none';
    }
}

function openStudentLoginModal() {
    document.getElementById('student-login-modal').style.display = 'block';
    document.getElementById('student-login-error').style.display = 'none';
    document.getElementById('student-login-form').reset();
}

function closeStudentLoginModal() {
    document.getElementById('student-login-modal').style.display = 'none';
}

function openAdminLoginModal() {
    document.getElementById('admin-login-modal').style.display = 'block';
    document.getElementById('admin-login-error').style.display = 'none';
    document.getElementById('admin-login-form').reset();
}

function closeAdminLoginModal() {
    document.getElementById('admin-login-modal').style.display = 'none';
}

function openSignupModal() {
    document.getElementById('signup-modal').style.display = 'block';
    document.getElementById('signup-error').style.display = 'none';
    document.getElementById('signup-form').reset();
}

function closeSignupModal() {
    document.getElementById('signup-modal').style.display = 'none';
}

function switchToSignup() {
    closeStudentLoginModal();
    openSignupModal();
}

function switchToStudentLogin() {
    closeSignupModal();
    openStudentLoginModal();
}

function handleSignup() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const studentId = document.getElementById('signup-student-id').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const errorDiv = document.getElementById('signup-error');

    // Reset error message
    errorDiv.style.display = 'none';

    // Validation
    if (!name || !email || !studentId || !phone || !password || !confirmPassword) {
        errorDiv.textContent = 'Please fill in all fields!';
        errorDiv.style.display = 'block';
        return;
    }

    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match!';
        errorDiv.style.display = 'block';
        return;
    }

    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters long!';
        errorDiv.style.display = 'block';
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        errorDiv.textContent = 'Please enter a valid email address!';
        errorDiv.style.display = 'block';
        return;
    }

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(u => u.email === email || u.studentId === studentId);

    if (existingUser) {
        if (existingUser.email === email) {
            errorDiv.textContent = 'Email already registered!';
        } else {
            errorDiv.textContent = 'Student ID already registered!';
        }
        errorDiv.style.display = 'block';
        return;
    }

    // Create new user (students only via signup)
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        studentId: studentId,
        phone: phone,
        password: password, // In production, this should be hashed
        role: 'student', // Signup is only for students
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Auto login after signup
    currentUser = newUser;
    localStorage.setItem('currentSession', JSON.stringify({
        email: email,
        role: 'student',
        loginTime: new Date().toISOString()
    }));

    updateAuthUI();
    closeSignupModal();
    showNotification('Account created successfully! Welcome!');
    
    // Check for order notifications
    checkStudentNotifications();
    
    // Pre-fill checkout form
    if (document.getElementById('student-name')) {
        document.getElementById('student-name').value = name;
        document.getElementById('student-id').value = studentId;
        document.getElementById('phone').value = phone;
    }
}

function handleStudentLogin() {
    try {
        const emailInput = document.getElementById('student-login-email');
        const passwordInput = document.getElementById('student-login-password');
        const errorDiv = document.getElementById('student-login-error');

        if (!emailInput || !passwordInput || !errorDiv) {
            console.error('Student login form elements not found');
            return;
        }

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        // Reset error message
        errorDiv.style.display = 'none';

        // Validation
        if (!email || !password) {
            errorDiv.textContent = 'Please fill in all fields!';
            errorDiv.style.display = 'block';
            return;
        }

        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email);

        if (!user) {
            errorDiv.textContent = 'Invalid email or password!';
            errorDiv.style.display = 'block';
            return;
        }

        // Check if user is a student
        if (user.role !== 'student') {
            errorDiv.textContent = 'Please use Admin Login for admin accounts!';
            errorDiv.style.display = 'block';
            return;
        }

        if (user.password !== password) {
            errorDiv.textContent = 'Invalid email or password!';
            errorDiv.style.display = 'block';
            return;
        }

        // Login successful
        currentUser = user;
        localStorage.setItem('currentSession', JSON.stringify({
            email: email,
            role: user.role,
            loginTime: new Date().toISOString()
        }));

        updateAuthUI();
        closeStudentLoginModal();
        showNotification(`Welcome back, ${user.name}!`);
        
        // Check for order notifications
        checkStudentNotifications();
        
        // Pre-fill checkout form
        if (document.getElementById('student-name')) {
            document.getElementById('student-name').value = user.name;
            document.getElementById('student-id').value = user.studentId;
            document.getElementById('phone').value = user.phone;
        }
    } catch (error) {
        console.error('Error in handleStudentLogin:', error);
        const errorDiv = document.getElementById('student-login-error');
        if (errorDiv) {
            errorDiv.textContent = 'An error occurred. Please try again.';
            errorDiv.style.display = 'block';
        }
    }
}

function handleAdminLogin() {
    const email = document.getElementById('admin-login-email').value.trim().toLowerCase();
    const password = document.getElementById('admin-login-password').value;
    const errorDiv = document.getElementById('admin-login-error');

    // Reset error message
    errorDiv.style.display = 'none';

    // Validation
    if (!email || !password) {
        errorDiv.textContent = 'Please fill in all fields!';
        errorDiv.style.display = 'block';
        return;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email);

    if (!user) {
        errorDiv.textContent = 'Invalid email or password!';
        errorDiv.style.display = 'block';
        return;
    }

    // Check if user is an admin
    if (user.role !== 'admin') {
        errorDiv.textContent = 'This account is not an admin account. Please use Student Login!';
        errorDiv.style.display = 'block';
        return;
    }

    if (user.password !== password) {
        errorDiv.textContent = 'Invalid email or password!';
        errorDiv.style.display = 'block';
        return;
    }

    // Login successful
    currentUser = user;
    localStorage.setItem('currentSession', JSON.stringify({
        email: email,
        role: user.role,
        loginTime: new Date().toISOString()
    }));

    updateAuthUI();
    closeAdminLoginModal();
    showNotification(`Welcome, Admin ${user.name}!`);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentSession');
    updateAuthUI();
    showNotification('You have been logged out successfully');
    
    // Clear checkout form
    if (document.getElementById('student-name')) {
        document.getElementById('student-name').value = '';
        document.getElementById('student-id').value = '';
        document.getElementById('phone').value = '';
    }
}

// Proceed to checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }

    // Check if user is logged in and is a student
    if (!currentUser) {
        showNotification('Please login to proceed with checkout', 'error');
        openStudentLoginModal();
        return;
    }
    
    if (currentUser.role !== 'student') {
        showNotification('Only students can place orders. Please login as a student.', 'error');
        openStudentLoginModal();
        return;
    }
    
    // Update modal cart items
    const modalCartItems = document.getElementById('modal-cart-items');
    modalCartItems.innerHTML = '';
    
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.style.marginBottom = '0.5rem';
        itemDiv.style.padding = '0.5rem';
        itemDiv.style.borderBottom = '1px solid #dee2e6';
        
        if (item.type === 'printing') {
            itemDiv.innerHTML = `
                <strong>${item.name}</strong><br>
                <small>Copies: ${item.details.copies} | Type: ${item.details.printType} | Size: ${item.details.paperSize}</small><br>
                <strong>₹${item.price}</strong>
            `;
        } else {
            itemDiv.innerHTML = `
                <strong>${item.name}</strong><br>
                <small>Quantity: ${item.quantity}</small><br>
                <strong>₹${item.price * item.quantity}</strong>
            `;
        }
        
        modalCartItems.appendChild(itemDiv);
    });
    
    // Update modal total
    const total = cart.reduce((sum, item) => {
        if (item.type === 'printing') {
            return sum + item.price;
        } else {
            return sum + (item.price * item.quantity);
        }
    }, 0);
    
    document.getElementById('modal-total').textContent = `₹${total}`;
    
    // Show checkout modal
    document.getElementById('checkout-modal').style.display = 'block';
}

// Place order
function placeOrder() {
    // Ensure user is logged in and is a student
    if (!currentUser) {
        showNotification('Please login to place an order', 'error');
        openStudentLoginModal();
        return;
    }
    
    if (currentUser.role !== 'student') {
        showNotification('Only students can place orders.', 'error');
        return;
    }

    const formData = new FormData(document.getElementById('checkout-form'));
    const orderData = {
        studentName: formData.get('student-name') || document.getElementById('student-name').value,
        studentId: formData.get('student-id') || document.getElementById('student-id').value,
        phone: formData.get('phone') || document.getElementById('phone').value,
        email: currentUser.email,
        userId: currentUser.id,
        pickupDate: formData.get('pickup-date') || document.getElementById('pickup-date').value,
        pickupTime: formData.get('pickup-time') || document.getElementById('pickup-time').value,
        items: cart,
        total: cart.reduce((sum, item) => {
            if (item.type === 'printing') {
                return sum + item.price;
            } else {
                return sum + (item.price * item.quantity);
            }
        }, 0),
        orderId: generateOrderId(),
        orderDate: new Date().toISOString(),
        status: 'pending' // pending, ready
    };
    
    // Store order in localStorage (in a real app, this would go to a database)
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Show success modal
    showSuccessModal(orderData);
    
    // Clear cart
    cart = [];
    updateCartCount();
    updateCartDisplay();
    
    // Close checkout modal
    document.getElementById('checkout-modal').style.display = 'none';
    
    // Reset form
    document.getElementById('checkout-form').reset();
}

// Generate order ID
function generateOrderId() {
    return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// Admin Functions
function loadAdminOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const ordersContainer = document.getElementById('admin-orders-container');
    
    if (orders.length === 0) {
        ordersContainer.innerHTML = '<p style="text-align: center; padding: 2rem; color: #6c757d;">No orders found.</p>';
        return;
    }
    
    // Sort orders by date (newest first)
    orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
    
    ordersContainer.innerHTML = '';
    
    orders.forEach((order, index) => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        orderCard.id = `order-${index}`;
        
        const statusClass = order.status === 'ready' ? 'status-ready' : 'status-pending';
        const statusText = order.status === 'ready' ? 'Ready to Pickup' : 'Pending';
        
        orderCard.innerHTML = `
            <div class="order-header">
                <div class="order-id-section">
                    <h3>Order ID: ${order.orderId}</h3>
                    <span class="order-status ${statusClass}">${statusText}</span>
                </div>
                <div class="order-date">Order Date: ${new Date(order.orderDate).toLocaleString()}</div>
            </div>
            <div class="order-details-grid">
                <div class="order-detail-item">
                    <strong>Student Name:</strong> ${order.studentName}
                </div>
                <div class="order-detail-item">
                    <strong>Student ID:</strong> ${order.studentId}
                </div>
                <div class="order-detail-item">
                    <strong>Email:</strong> ${order.email}
                </div>
                <div class="order-detail-item">
                    <strong>Phone:</strong> ${order.phone}
                </div>
                <div class="order-detail-item">
                    <strong>Pickup Date:</strong> ${order.pickupDate}
                </div>
                <div class="order-detail-item">
                    <strong>Pickup Time Slot:</strong> ${order.pickupTime}
                </div>
            </div>
            <div class="order-items-section">
                <h4>Order Items:</h4>
                <ul class="order-items-list">
                    ${order.items.map(item => {
                        if (item.type === 'printing') {
                            return `<li>${item.name} - Copies: ${item.details.copies}, Type: ${item.details.printType}, Size: ${item.details.paperSize} - ₹${item.price}</li>`;
                        } else {
                            return `<li>${item.name} - Quantity: ${item.quantity} - ₹${item.price * item.quantity}</li>`;
                        }
                    }).join('')}
                </ul>
            </div>
            <div class="order-footer">
                <div class="order-total">
                    <strong>Total Amount: ₹${order.total}</strong>
                </div>
                ${order.status === 'pending' ? 
                    `<button class="btn btn-primary" onclick="markOrderReady('${order.orderId}')">Mark as Ready to Pickup</button>` :
                    `<button class="btn btn-success" disabled>Order Ready</button>`
                }
            </div>
        `;
        
        ordersContainer.appendChild(orderCard);
    });
}

function markOrderReady(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.orderId === orderId);
    
    if (orderIndex !== -1) {
        const order = orders[orderIndex];
        order.status = 'ready';
        order.readyDate = new Date().toISOString();
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Create notification for the student
        const notifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]');
        const notification = {
            id: Date.now().toString(),
            orderId: order.orderId,
            studentEmail: order.email,
            message: `Your order ${order.orderId} is ready for pickup!`,
            pickupDate: order.pickupDate,
            pickupTime: order.pickupTime,
            createdAt: new Date().toISOString(),
            read: false
        };
        notifications.push(notification);
        localStorage.setItem('studentNotifications', JSON.stringify(notifications));
        
        showNotification('Order marked as ready to pickup!');
        loadAdminOrders(); // Refresh the orders list
    }
}

function filterOrders(status) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const ordersContainer = document.getElementById('admin-orders-container');
    
    let filteredOrders = orders;
    if (status !== 'all') {
        filteredOrders = orders.filter(order => order.status === status);
    }
    
    if (filteredOrders.length === 0) {
        ordersContainer.innerHTML = '<p style="text-align: center; padding: 2rem; color: #6c757d;">No orders found.</p>';
        return;
    }
    
    // Sort orders by date (newest first)
    filteredOrders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
    
    ordersContainer.innerHTML = '';
    
    filteredOrders.forEach((order, index) => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        const statusClass = order.status === 'ready' ? 'status-ready' : 'status-pending';
        const statusText = order.status === 'ready' ? 'Ready to Pickup' : 'Pending';
        
        orderCard.innerHTML = `
            <div class="order-header">
                <div class="order-id-section">
                    <h3>Order ID: ${order.orderId}</h3>
                    <span class="order-status ${statusClass}">${statusText}</span>
                </div>
                <div class="order-date">Order Date: ${new Date(order.orderDate).toLocaleString()}</div>
            </div>
            <div class="order-details-grid">
                <div class="order-detail-item">
                    <strong>Student Name:</strong> ${order.studentName}
                </div>
                <div class="order-detail-item">
                    <strong>Student ID:</strong> ${order.studentId}
                </div>
                <div class="order-detail-item">
                    <strong>Email:</strong> ${order.email}
                </div>
                <div class="order-detail-item">
                    <strong>Phone:</strong> ${order.phone}
                </div>
                <div class="order-detail-item">
                    <strong>Pickup Date:</strong> ${order.pickupDate}
                </div>
                <div class="order-detail-item">
                    <strong>Pickup Time Slot:</strong> ${order.pickupTime}
                </div>
            </div>
            <div class="order-items-section">
                <h4>Order Items:</h4>
                <ul class="order-items-list">
                    ${order.items.map(item => {
                        if (item.type === 'printing') {
                            return `<li>${item.name} - Copies: ${item.details.copies}, Type: ${item.details.printType}, Size: ${item.details.paperSize} - ₹${item.price}</li>`;
                        } else {
                            return `<li>${item.name} - Quantity: ${item.quantity} - ₹${item.price * item.quantity}</li>`;
                        }
                    }).join('')}
                </ul>
            </div>
            <div class="order-footer">
                <div class="order-total">
                    <strong>Total Amount: ₹${order.total}</strong>
                </div>
                ${order.status === 'pending' ? 
                    `<button class="btn btn-primary" onclick="markOrderReady('${order.orderId}')">Mark as Ready to Pickup</button>` :
                    `<button class="btn btn-success" disabled>Order Ready</button>`
                }
            </div>
        `;
        
        ordersContainer.appendChild(orderCard);
    });
}

// Student Notification Functions
function checkStudentNotifications() {
    if (!currentUser || currentUser.role !== 'student') {
        document.getElementById('student-notifications').style.display = 'none';
        return;
    }
    
    const notifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]');
    const userNotifications = notifications.filter(n => 
        n.studentEmail === currentUser.email && !n.read
    );
    
    if (userNotifications.length === 0) {
        document.getElementById('student-notifications').style.display = 'none';
        return;
    }
    
    // Show notifications section
    document.getElementById('student-notifications').style.display = 'block';
    const notificationsContainer = document.getElementById('notifications-container');
    notificationsContainer.innerHTML = '';
    
    // Sort by date (newest first)
    userNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    userNotifications.forEach(notification => {
        const notificationCard = document.createElement('div');
        notificationCard.className = 'notification-card';
        notificationCard.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="notification-content">
                <h3>Order Ready for Pickup!</h3>
                <p><strong>Order ID:</strong> ${notification.orderId}</p>
                <p>${notification.message}</p>
                <p class="pickup-info">
                    <i class="fas fa-calendar"></i> <strong>Pickup Date:</strong> ${notification.pickupDate}<br>
                    <i class="fas fa-clock"></i> <strong>Pickup Time Slot:</strong> ${notification.pickupTime}
                </p>
                <p class="notification-message">You can pick up your order at the specified time slot!</p>
            </div>
            <button class="btn btn-secondary btn-small" onclick="markNotificationRead('${notification.id}')">Mark as Read</button>
        `;
        notificationsContainer.appendChild(notificationCard);
    });
    
    // Scroll to notifications
    setTimeout(() => {
        document.getElementById('student-notifications').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 500);
}

function markNotificationRead(notificationId) {
    const notifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]');
    const notificationIndex = notifications.findIndex(n => n.id === notificationId);
    
    if (notificationIndex !== -1) {
        notifications[notificationIndex].read = true;
        localStorage.setItem('studentNotifications', JSON.stringify(notifications));
        checkStudentNotifications(); // Refresh notifications
    }
}

// Show success modal
function showSuccessModal(orderData) {
    const orderDetails = document.getElementById('order-details');
    orderDetails.innerHTML = `
        <p><strong>Order ID:</strong> ${orderData.orderId}</p>
        <p><strong>Name:</strong> ${orderData.studentName}</p>
        <p><strong>Student ID:</strong> ${orderData.studentId}</p>
        <p><strong>Pickup Date:</strong> ${orderData.pickupDate}</p>
        <p><strong>Pickup Time:</strong> ${orderData.pickupTime}</p>
        <p><strong>Total Amount:</strong> ₹${orderData.total}</p>
        <p><strong>Items:</strong></p>
        <ul>
            ${orderData.items.map(item => {
                if (item.type === 'printing') {
                    return `<li>${item.name} - ₹${item.price}</li>`;
                } else {
                    return `<li>${item.name} (Qty: ${item.quantity}) - ₹${item.price * item.quantity}</li>`;
                }
            }).join('')}
        </ul>
    `;
    
    document.getElementById('success-modal').style.display = 'block';
}

// Close success modal
function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        ${type === 'error' ? 'background-color: #e74c3c;' : 'background-color: #27ae60;'}
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Smooth scrolling for navigation
function smoothScroll(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
    }
} 