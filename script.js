// Configuration - Easy to customize for different barbers
const BARBER_CONFIG = {
    whatsappNumber: '2348084131270', // Replace with actual WhatsApp number (include country code, no + sign)
    businessName: 'Elite Barber Studio',
    services: {
        'Premium Haircut': { price: '$35', duration: '45 minutes' },
        'Beard Trim & Shape': { price: '$25', duration: '30 minutes' },
        'Home Service': { price: '$60', duration: '60 minutes' }
    }
};

// Hero background image loading and animation
function initializeHero() {
    const heroSection = document.getElementById('home');
    const heroBackground = heroSection.querySelector('.bg-cover');
    
    // Add loading class initially
    heroBackground.classList.add('hero-loading');
    
    // Create image object to preload
    const img = new Image();
    img.onload = function() {
        // Remove loading class and add proper background
        heroBackground.classList.remove('hero-loading');
        heroBackground.style.backgroundImage = "url('/images/hero.jpg')";
        
        // Add parallax effect on desktop
        if (window.innerWidth > 768) {
            heroBackground.classList.add('hero-bg');
        }
    };
    
    // Fallback if image fails to load
    img.onerror = function() {
        heroBackground.style.background = 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)';
    };
    
    img.src = '/images/hero.jpg';
}

// Parallax effect for hero background
function handleParallax() {
    if (window.innerWidth <= 768) return; // Disable on mobile for performance
    
    const heroSection = document.getElementById('home');
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    
    if (heroSection && scrolled < window.innerHeight) {
        const heroBackground = heroSection.querySelector('.bg-cover');
        if (heroBackground) {
            heroBackground.style.transform = `translateY(${rate}px)`;
        }
    }
}

// Intersection Observer for scroll animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observe sections for scroll animations
    document.querySelectorAll('section:not(#home)').forEach(section => {
        observer.observe(section);
    });
}

// Mobile menu toggle
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenu.classList.toggle('hidden');
}

// Smooth scrolling for navigation links
document.addEventListener('DOMContentLoaded', function() {
    // Initialize hero
    initializeHero();
    
    // Initialize scroll animations
    initializeScrollAnimations();
    
    // Set minimum date to today
    const dateInput = document.getElementById('dateSelect');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // Add smooth scrolling to navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Handle form submission
    document.getElementById('bookingForm').addEventListener('submit', handleBookingSubmission);
    
    // Add parallax scroll listener
    window.addEventListener('scroll', handleParallax);
});

// Select service from service cards
function selectService(serviceName, price, duration) {
    const serviceSelect = document.getElementById('serviceSelect');
    const serviceValue = `${serviceName} - ${price} - ${duration}`;
    
    // Find and select the matching option
    for (let option of serviceSelect.options) {
        if (option.value === serviceValue) {
            option.selected = true;
            break;
        }
    }
    
    // Scroll to booking section
    document.getElementById('booking').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
    
    // Add a subtle highlight effect to the form
    const bookingForm = document.getElementById('bookingForm');
    bookingForm.classList.add('ring-2', 'ring-yellow-400');
    setTimeout(() => {
        bookingForm.classList.remove('ring-2', 'ring-yellow-400');
    }, 2000);
}

// Handle booking form submission
function handleBookingSubmission(e) {
    e.preventDefault();
    
    // Get form data
    const service = document.getElementById('serviceSelect').value;
    const date = document.getElementById('dateSelect').value;
    const time = document.getElementById('timeSelect').value;
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    
    // Validate form
    if (!service || !date || !time || !name || !phone) {
        alert('Please fill in all fields');
        return;
    }
    
    // Format date for better readability
    const formattedDate = new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Create WhatsApp message
    const message = createWhatsAppMessage(service, formattedDate, time, name, phone);
    
    // Create WhatsApp URL
    const whatsappUrl = `https://wa.me/${BARBER_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    // Show confirmation message
    showConfirmationMessage();
    
    // Open WhatsApp (with a small delay to show the confirmation)
    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
    }, 1000);
    
    // Reset form after submission
    setTimeout(() => {
        document.getElementById('bookingForm').reset();
        hideConfirmationMessage();
    }, 3000);
}

// Create WhatsApp message
function createWhatsAppMessage(service, date, time, name, phone) {
    return `🔥 NEW BOOKING REQUEST 🔥

📋 Service: ${service}
📅 Date: ${date}
⏰ Time: ${time}
👤 Name: ${name}
📞 Phone: ${phone}

Hi! I'd like to book an appointment at ${BARBER_CONFIG.businessName}. Please confirm if this time slot is available. Thank you!`;
}

// Show confirmation message
function showConfirmationMessage() {
    const confirmationMessage = document.getElementById('confirmationMessage');
    confirmationMessage.classList.remove('hidden');
    confirmationMessage.classList.add('animate-pulse');
}

// Hide confirmation message
function hideConfirmationMessage() {
    const confirmationMessage = document.getElementById('confirmationMessage');
    confirmationMessage.classList.add('hidden');
    confirmationMessage.classList.remove('animate-pulse');
}

// Add scroll effect to navigation
window.addEventListener('scroll', function() {
    const nav = document.querySelector('nav');
    if (window.scrollY > 100) {
        nav.classList.add('bg-black/95');
    } else {
        nav.classList.remove('bg-black/95');
    }
});

// Add loading animation for service selection
document.querySelectorAll('[onclick^="selectService"]').forEach(button => {
    button.addEventListener('click', function() {
        const originalText = this.innerHTML;
        this.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Selected';
        this.disabled = true;
        
        setTimeout(() => {
            this.innerHTML = originalText;
            this.disabled = false;
        }, 1500);
    });
});

// Form validation with real-time feedback
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('input, select');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('border-red-500')) {
                validateField(this);
            }
        });
    });
});

function validateField(field) {
    const isValid = field.checkValidity() && field.value.trim() !== '';
    
    if (isValid) {
        field.classList.remove('border-red-500');
        field.classList.add('border-green-500');
    } else {
        field.classList.remove('border-green-500');
        field.classList.add('border-red-500');
    }
    
    // Remove validation classes after a delay
    setTimeout(() => {
        field.classList.remove('border-red-500', 'border-green-500');
    }, 3000);
}