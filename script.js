// ===================== PRELOADER =====================
document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("preloader");

    function hidePreloader() {
        if(preloader){
            preloader.style.opacity = "0";
            preloader.style.transition = "opacity 0.5s ease";
            setTimeout(() => {
                preloader.style.display = "none";
            }, 500);
        }
    }

    // Ha minden betöltődött
    window.addEventListener("load", hidePreloader);

    // Biztonsági timeout max 3 másodperc
    setTimeout(hidePreloader, 3000);
});

// ===================== HAMBURGER MENU =====================
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

hamburger?.addEventListener("click", () => {
    navMenu.classList.toggle("active");
    hamburger.classList.toggle("active");
});

// ===================== REVEAL ON SCROLL =====================
function reveal() {
    const reveals = document.querySelectorAll(".reveal");

    for (let i = 0; i < reveals.length; i++) {
        const windowHeight = window.innerHeight;
        const elementTop = reveals[i].getBoundingClientRect().top;
        const elementVisible = 150;

        if(elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add("active");
        } else {
            reveals[i].classList.remove("active");
        }
    }
}
window.addEventListener("scroll", reveal);
reveal(); // induláskor is

// ===================== HERO FLOATING ELEMENTS =====================
const heroBg = document.querySelector(".hero-bg-animation");

if(heroBg){
    heroBg.style.position = "absolute";
    let x = 0, y = 0;
    let dx = 0.2, dy = 0.2;

    function floatAnim() {
        x += dx;
        y += dy;

        if(Math.abs(x) > 50) dx *= -1;
        if(Math.abs(y) > 50) dy *= -1;

        heroBg.style.transform = `translate(${x}px, ${y}px)`;
        requestAnimationFrame(floatAnim);
    }
    floatAnim();
}

// ===================== SERVICE CARD 3D TILT =====================
const serviceCards = document.querySelectorAll(".service-card");

serviceCards.forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const deltaX = (x - centerX) / centerX;
        const deltaY = (y - centerY) / centerY;

        card.style.transform = `rotateY(${deltaX*10}deg) rotateX(${-deltaY*10}deg) scale(1.05)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
    });
});

// ===================== BUTTON PULSE =====================
const buttons = document.querySelectorAll(".btn-primary");
buttons.forEach(btn => {
    btn.addEventListener("mouseenter", () => {
        btn.style.animation = "pulse 1.2s infinite alternate";
    });
    btn.addEventListener("mouseleave", () => {
        btn.style.animation = "";
    });
});

// ===================== FOOTER SOCIAL ICON HOVER =====================
const socialIcons = document.querySelectorAll(".footer-col .social-links a");
socialIcons.forEach(icon => {
    icon.addEventListener("mouseenter", () => {
        icon.style.transform = "scale(1.2) rotate(10deg)";
    });
    icon.addEventListener("mouseleave", () => {
        icon.style.transform = "scale(1) rotate(0deg)";
    });
});

const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;

const particles = [];
for(let i = 0; i < 100; i++){
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        dx: (Math.random() - 0.5) * 2,
        dy: (Math.random() - 0.5) * 2
    });
}

function animate(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = "#0ef5ff";
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if(p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if(p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });
    requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
});

// Smooth anchor scroll with fixed header offset
document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    event.preventDefault();
    const header = document.querySelector(".header-container");
    const offset = header ? header.offsetHeight : 120;
    const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
});
