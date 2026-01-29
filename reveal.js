const revealElements = document.querySelectorAll('.service-card, .about-section, .contact-wrapper, .footer-col');

function revealOnScroll() {
    const windowHeight = window.innerHeight;
    revealElements.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        if (elementTop < windowHeight - 50) {
            el.classList.add('visible');
        }
    });
}

// Scroll és betöltéskor is
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);