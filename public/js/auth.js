/**
 * Authentication Management System
 * Handles user authentication, session management, and UI updates
 */
class Auth {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = this.getUser();
        this.isGuestMode = !this.isLoggedIn();
        this.tokenExpiryKey = 'token_expiry';
        
        // Validate token on initialization
        this.validateSession();
    }

    /**
     * Get user data from localStorage
     * @returns {Object|null} User object or null
     */
    getUser() {
        try {
            const userStr = localStorage.getItem('user');
            return userStr ? JSON.parse(userStr) : null;
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }

    /**
     * Check if user is logged in
     * @returns {boolean}
     */
    isLoggedIn() {
        return !!this.token && !!this.user && !this.isTokenExpired();
    }

    /**
     * Check if user is in guest mode
     * @returns {boolean}
     */
    isGuest() {
        return !this.isLoggedIn();
    }

    /**
     * Check if user is an admin
     * @returns {boolean}
     */
    isAdmin() {
        return this.isLoggedIn() && this.user.role === 'admin';
    }

    /**
     * Check if token has expired
     * @returns {boolean}
     */
    isTokenExpired() {
        const expiry = localStorage.getItem(this.tokenExpiryKey);
        if (!expiry) return false;
        
        const expiryTime = parseInt(expiry);
        const currentTime = Date.now();
        
        return currentTime > expiryTime;
    }

    /**
     * Set token expiry time (30 days from now)
     */
    setTokenExpiry() {
        const expiryTime = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 days
        localStorage.setItem(this.tokenExpiryKey, expiryTime.toString());
    }

    /**
     * Validate current session
     */
    validateSession() {
        if (this.token && this.isTokenExpired()) {
            console.log('Session expired, logging out...');
            this.logout(true); // Silent logout
        }
    }

    /**
     * Validate email format
     * @param {string} email
     * @returns {boolean}
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     * @param {string} password
     * @returns {Object} { valid: boolean, message: string }
     */
    validatePassword(password) {
        if (password.length < 6) {
            return { valid: false, message: 'Password must be at least 6 characters long' };
        }
        return { valid: true, message: '' };
    }

    /**
     * Login user
     * @param {string} email
     * @param {string} password
     * @returns {Promise<Object>}
     */
    async login(email, password) {
        try {
            // Validate inputs
            if (!email || !password) {
                return { success: false, error: 'Email and password are required' };
            }

            if (!this.validateEmail(email)) {
                return { success: false, error: 'Please enter a valid email address' };
            }

            const passwordValidation = this.validatePassword(password);
            if (!passwordValidation.valid) {
                return { success: false, error: passwordValidation.message };
            }

            // Call API
            const data = await api.auth.login({ email, password });
            
            // Store authentication data
            this.token = data.token;
            this.user = data.user;
            this.isGuestMode = false;
            
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            this.setTokenExpiry();
            
            // Clear guest cart when logging in
            localStorage.removeItem('cart_guest');
            
            // Update UI
            this.updateUI();
            
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                error: error.message || 'Login failed. Please check your credentials and try again.' 
            };
        }
    }

    /**
     * Register new user
     * @param {Object} userData
     * @returns {Promise<Object>}
     */
    async register(userData) {
        try {
            // Validate inputs
            if (!userData.email || !userData.password || !userData.name) {
                return { success: false, error: 'All fields are required' };
            }

            if (!this.validateEmail(userData.email)) {
                return { success: false, error: 'Please enter a valid email address' };
            }

            const passwordValidation = this.validatePassword(userData.password);
            if (!passwordValidation.valid) {
                return { success: false, error: passwordValidation.message };
            }

            // Call API
            const data = await api.auth.register(userData);
            
            // Store authentication data
            this.token = data.token;
            this.user = data.user;
            this.isGuestMode = false;
            
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            this.setTokenExpiry();
            
            // Clear guest cart when registering
            localStorage.removeItem('cart_guest');
            
            // Update UI
            this.updateUI();
            
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Registration error:', error);
            return { 
                success: false, 
                error: error.message || 'Registration failed. Please try again.' 
            };
        }
    }

    /**
     * Logout user
     * @param {boolean} silent - If true, don't show notification or redirect
     */
    logout(silent = false) {
        // Store user ID before clearing
        const userId = this.user?._id;
        
        // Clear authentication data
        this.token = null;
        this.user = null;
        this.isGuestMode = true;
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem(this.tokenExpiryKey);
        
        // Clear user-specific cart
        if (userId) {
            localStorage.removeItem(`cart_${userId}`);
        }
        
        // Clear any other user data
        localStorage.removeItem('cart');
        
        if (!silent) {
            // Show notification
            if (typeof toast !== 'undefined') {
                toast.success('You have been logged out successfully', 'Logged Out');
            }
            
            // Redirect to home after a short delay
            setTimeout(() => {
                window.location.href = '/';
            }, 500);
        }
    }

    /**
     * Require authentication to access a page/feature
     * @param {string} message - Custom message to display
     * @returns {boolean}
     */
    requireAuth(message = 'Please login to continue') {
        if (!this.isLoggedIn()) {
            if (typeof toast !== 'undefined') {
                toast.warning(message, 'Authentication Required');
            }
            setTimeout(() => {
                const currentPath = window.location.pathname + window.location.search;
                window.location.href = '/login.html?redirect=' + encodeURIComponent(currentPath);
            }, 1000);
            return false;
        }
        return true;
    }

    /**
     * Require user (not guest) to access a feature
     * @param {string} message - Custom message to display
     * @returns {boolean}
     */
    requireUser(message = 'This feature is only available to registered users') {
        if (this.isGuest()) {
            if (typeof toast !== 'undefined') {
                toast.warning(message, 'Login Required');
            }
            return false;
        }
        return true;
    }

    /**
     * Require admin role to access a page/feature
     * @param {string} redirectUrl - Where to redirect non-admins
     * @returns {boolean}
     */
    requireAdmin(redirectUrl = '/') {
        if (!this.isLoggedIn()) {
            if (typeof toast !== 'undefined') {
                toast.error('Please login to access this page', 'Authentication Required');
            }
            setTimeout(() => {
                window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
            }, 1000);
            return false;
        }
        
        if (!this.isAdmin()) {
            if (typeof toast !== 'undefined') {
                toast.error('You do not have permission to access this page', 'Access Denied');
            }
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1500);
            return false;
        }
        
        return true;
    }

    /**
     * Update UI elements based on authentication state
     */
    updateUI() {
        const authActions = document.querySelector('.auth-actions');
        const userMenu = document.querySelector('.user-menu');
        const adminLink = document.querySelector('.admin-only');

        if (!authActions || !userMenu) return;

        if (this.isLoggedIn()) {
            // Hide login/register buttons
            authActions.style.display = 'none';
            userMenu.style.display = 'flex';

            // Update user name
            const userName = userMenu.querySelector('.user-name');
            if (userName) {
                userName.textContent = this.user.name || 'User';
            }

            // Show admin link if user is admin
            if (adminLink) {
                if (this.isAdmin()) {
                    adminLink.style.display = 'flex';
                    adminLink.href = '/admin.html';
                } else {
                    adminLink.style.display = 'none';
                }
            }

            // Update cart count if cart functionality exists
            if (typeof updateCartCount === 'function') {
                updateCartCount();
            }
        } else {
            // Show login/register buttons
            authActions.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    }

    /**
     * Setup user dropdown toggle functionality
     */
    setupDropdown() {
        const userBtn = document.querySelector('.user-btn');
        const dropdownMenu = document.querySelector('.dropdown-menu');
        
        if (userBtn && dropdownMenu) {
            userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdownMenu.classList.toggle('show');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.user-dropdown')) {
                    dropdownMenu.classList.remove('show');
                }
            });
        }
    }
}

// Initialize auth instance
const auth = new Auth();

// Initialize UI and event handlers when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Update UI based on auth state
    auth.updateUI();
    
    // Setup dropdown functionality
    auth.setupDropdown();

    // Setup logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    }

    // Setup menu toggle for mobile
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });
    }
});

// Export auth instance for use in other scripts
window.auth = auth;

