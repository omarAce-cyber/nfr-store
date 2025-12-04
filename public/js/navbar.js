/**
 * Navbar Component Manager
 * Handles navigation bar functionality and updates
 */
class NavbarManager {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.init();
    }

    /**
     * Initialize navbar functionality
     */
    init() {
        this.setupScrollEffect();
        this.setupMobileMenu();
        this.setupUserDropdown();
        this.updateAuthUI();
    }

    /**
     * Add scroll effect to navbar
     */
    setupScrollEffect() {
        if (!this.navbar) return;

        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            // Add shadow when scrolled
            if (currentScroll > 10) {
                this.navbar.classList.add('scrolled');
            } else {
                this.navbar.classList.remove('scrolled');
            }

            // Hide navbar on scroll down, show on scroll up
            if (currentScroll > lastScroll && currentScroll > 80) {
                this.navbar.classList.add('hidden');
            } else {
                this.navbar.classList.remove('hidden');
            }

            lastScroll = currentScroll;
        });
    }

    /**
     * Setup mobile menu toggle
     */
    setupMobileMenu() {
        const menuToggle = document.getElementById('menuToggle');
        const navLinks = document.getElementById('navLinks');

        if (!menuToggle || !navLinks) return;

        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinks.classList.toggle('active');
            
            const icon = menuToggle.querySelector('i');
            if (icon) {
                if (navLinks.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-container')) {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });

        // Close menu when clicking a link
        const navLinksItems = navLinks.querySelectorAll('.nav-link');
        navLinksItems.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        });
    }

    /**
     * Setup user dropdown toggle
     */
    setupUserDropdown() {
        const userBtn = document.querySelector('.user-btn');
        const dropdownMenu = document.querySelector('.dropdown-menu');

        if (!userBtn || !dropdownMenu) return;

        userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
            
            // Rotate chevron icon
            const chevron = userBtn.querySelector('.fa-chevron-down');
            if (chevron) {
                chevron.style.transform = dropdownMenu.classList.contains('show') 
                    ? 'rotate(180deg)' 
                    : 'rotate(0deg)';
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                dropdownMenu.classList.remove('show');
                const chevron = userBtn.querySelector('.fa-chevron-down');
                if (chevron) {
                    chevron.style.transform = 'rotate(0deg)';
                }
            }
        });

        // Close dropdown when clicking a dropdown item
        const dropdownItems = dropdownMenu.querySelectorAll('.dropdown-item');
        dropdownItems.forEach(item => {
            item.addEventListener('click', () => {
                dropdownMenu.classList.remove('show');
                const chevron = userBtn.querySelector('.fa-chevron-down');
                if (chevron) {
                    chevron.style.transform = 'rotate(0deg)';
                }
            });
        });
    }

    /**
     * Update authentication UI elements
     */
    updateAuthUI() {
        if (typeof auth === 'undefined') {
            console.warn('Auth object not found. Make sure auth.js is loaded before navbar.js');
            return;
        }

        const authActions = document.querySelector('.auth-actions');
        const userMenu = document.querySelector('.user-menu');
        const adminLink = document.querySelector('.admin-only');
        const userName = document.querySelector('.user-name');

        if (!authActions || !userMenu) return;

        if (auth.isLoggedIn()) {
            // Show user menu, hide auth actions
            authActions.style.display = 'none';
            userMenu.style.display = 'flex';

            // Update user name
            if (userName && auth.user) {
                userName.textContent = auth.user.name || 'User';
            }

            // Show/hide admin link
            if (adminLink) {
                if (auth.isAdmin()) {
                    adminLink.style.display = 'flex';
                    adminLink.href = '/admin.html';
                } else {
                    adminLink.style.display = 'none';
                }
            }

            // Update cart count if cart module exists
            if (typeof updateCartCount === 'function') {
                updateCartCount();
            }
        } else {
            // Show auth actions, hide user menu
            authActions.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    }

    /**
     * Highlight active navigation link
     */
    highlightActiveLink() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');

        navLinks.forEach(link => {
            const linkPath = new URL(link.href).pathname;
            
            if (linkPath === currentPath) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
}

// Initialize navbar when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const navbarManager = new NavbarManager();
    navbarManager.highlightActiveLink();
    
    // Export for external access
    window.navbarManager = navbarManager;
});
