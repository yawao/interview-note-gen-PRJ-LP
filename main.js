// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    initializeScrollTracking();
    initializeCTATracking();
    initializeSectionView();
});

// Form initialization
function initializeForm() {
    const form = document.getElementById('registrationForm');
    const submitButton = document.getElementById('submitButton');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const agreementCheckbox = document.getElementById('agreement');
    
    // Form validation
    function validateForm() {
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isAgreementChecked = agreementCheckbox.checked;
        
        submitButton.disabled = !(isNameValid && isEmailValid && isAgreementChecked);
    }
    
    function validateName() {
        const name = nameInput.value.trim();
        const nameError = document.getElementById('nameError');
        
        if (!name) {
            showError(nameInput, nameError, '氏名を入力してください');
            return false;
        }
        
        if (name.length > 50) {
            showError(nameInput, nameError, '氏名は50文字以内で入力してください');
            return false;
        }
        
        hideError(nameInput, nameError);
        return true;
    }
    
    function validateEmail() {
        const email = emailInput.value.trim();
        const emailError = document.getElementById('emailError');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!email) {
            showError(emailInput, emailError, 'メールアドレスを入力してください');
            return false;
        }
        
        if (!emailRegex.test(email)) {
            showError(emailInput, emailError, '正しいメールアドレスを入力してください');
            return false;
        }
        
        hideError(emailInput, emailError);
        return true;
    }
    
    function showError(input, errorElement, message) {
        input.setAttribute('aria-invalid', 'true');
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
    
    function hideError(input, errorElement) {
        input.setAttribute('aria-invalid', 'false');
        errorElement.textContent = '';
        errorElement.classList.remove('show');
    }
    
    // Event listeners
    nameInput.addEventListener('input', validateForm);
    nameInput.addEventListener('blur', validateName);
    emailInput.addEventListener('input', validateForm);
    emailInput.addEventListener('blur', validateEmail);
    agreementCheckbox.addEventListener('change', validateForm);
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Check honeypot
        if (form.website.value) {
            console.log('Spam detected via honeypot');
            return;
        }
        
        if (!validateName() || !validateEmail() || !agreementCheckbox.checked) {
            return;
        }
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        delete data.website; // Remove honeypot field
        
        try {
            submitButton.disabled = true;
            submitButton.textContent = '送信中...';
            
            // Mock API call - random success/failure
            const response = await mockApiCall(data);
            
            if (response.success) {
                showSuccessMessage();
                trackEvent('submit_prereg', { result: 'success' });
                form.reset();
                validateForm();
            } else {
                throw new Error('API Error');
            }
        } catch (error) {
            showErrorBanner();
            trackEvent('submit_prereg', { result: 'error' });
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = '今すぐ無料で試す';
        }
    });
}

// Mock API call
async function mockApiCall(data) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 80% success rate for demo
            const success = Math.random() > 0.2;
            resolve({ success });
        }, 1000);
    });
}

function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    const errorBanner = document.getElementById('errorBanner');
    
    errorBanner.style.display = 'none';
    successMessage.style.display = 'block';
    
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 5000);
}

function showErrorBanner() {
    const successMessage = document.getElementById('successMessage');
    const errorBanner = document.getElementById('errorBanner');
    
    successMessage.style.display = 'none';
    errorBanner.style.display = 'block';
    
    setTimeout(() => {
        errorBanner.style.display = 'none';
    }, 5000);
}

// Scroll tracking
function initializeScrollTracking() {
    let scrollDepths = { 50: false, 75: false, 100: false };
    
    window.addEventListener('scroll', function() {
        const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
        
        Object.keys(scrollDepths).forEach(depth => {
            if (scrollPercent >= parseInt(depth) && !scrollDepths[depth]) {
                scrollDepths[depth] = true;
                trackEvent('scroll_depth', { depth: parseInt(depth) });
            }
        });
    });
}

// CTA tracking
function initializeCTATracking() {
    // Legacy data-placement support
    document.querySelectorAll('[data-placement]').forEach(button => {
        button.addEventListener('click', function() {
            const placement = this.getAttribute('data-placement');
            trackEvent('click_cta', { placement });
        });
    });
    
    // New data-cta support
    document.querySelectorAll('[data-cta]').forEach(element => {
        element.addEventListener('click', function() {
            const location = this.getAttribute('data-cta') || 'unknown';
            trackEvent('cta_click', { location });
        });
    });
}

// Smooth scroll to form
function scrollToForm() {
    const registrationSection = document.getElementById('register') || document.getElementById('registration');
    if (registrationSection) {
        registrationSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Focus on first input for accessibility
        setTimeout(() => {
            const firstInput = document.getElementById('company');
            if (firstInput) {
                firstInput.focus();
            }
        }, 1000);
    }
}

// Section view tracking
function initializeSectionView() {
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.id;
                trackEvent('scroll_section_view', { section: sectionId });
            }
        });
    }, { threshold: 0.5 });
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

// FAQ toggle
function toggleFaq(button) {
    const faqItem = button.closest('.faq-item');
    const isActive = faqItem.classList.contains('active');
    
    // Close all FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Open clicked item if it wasn't already active
    if (!isActive) {
        faqItem.classList.add('active');
    }
}

// Event tracking
function trackEvent(eventName, properties = {}) {
    console.log(`Event: ${eventName}`, properties);
    
    // In a real implementation, this would send data to analytics
    // Example: gtag('event', eventName, properties);
    // Example: analytics.track(eventName, properties);
}

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    // Enter key on FAQ questions
    if (e.target.classList.contains('faq-question') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        toggleFaq(e.target);
    }
    
    // Escape key to close FAQ
    if (e.key === 'Escape') {
        document.querySelectorAll('.faq-item.active').forEach(item => {
            item.classList.remove('active');
        });
    }
});

// Accessibility improvements
window.addEventListener('load', function() {
    // Add focus indicators
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-navigation');
    });
});

// Performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add keyboard navigation styles
const style = document.createElement('style');
style.textContent = `
    .keyboard-navigation *:focus {
        outline: 2px solid #F58933 !important;
        outline-offset: 2px !important;
    }
    
    @media (prefers-reduced-motion: reduce) {
        .hero, .faq-answer {
            transition: none !important;
        }
    }
`;
document.head.appendChild(style);