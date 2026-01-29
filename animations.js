// Typewriter effekt a hero szöveghez
const typewriterText = [
    "Liquid glass élmény, hardcore hibakeresés",
    "Adatmentés, ha minden más kudarcot vallott",
    "Egyedi PC-k és szerverek neon fényben"
];
let typeIndex = 0;
let charIndex = 0;
const typeSpeed = 100;
const eraseSpeed = 50;
const delayBetween = 2000;

const typewriterEl = document.getElementById("typewriter");

function typeWriter() {
    if (charIndex < typewriterText[typeIndex].length) {
        typewriterEl.textContent += typewriterText[typeIndex].charAt(charIndex);
        charIndex++;
        setTimeout(typeWriter, typeSpeed);
    } else {
        setTimeout(eraseWriter, delayBetween);
    }
}

function eraseWriter() {
    if (charIndex > 0) {
        typewriterEl.textContent = typewriterText[typeIndex].substring(0, charIndex - 1);
        charIndex--;
        setTimeout(eraseWriter, eraseSpeed);
    } else {
        typeIndex = (typeIndex + 1) % typewriterText.length;
        setTimeout(typeWriter, typeSpeed);
    }
}

// Indítás
window.addEventListener("load", typeWriter);

document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".header-container");
    const topBar = document.querySelector(".top-bar");

    const handleScroll = () => {
        if (window.scrollY > 50) {
            if (header) header.classList.add("scrolled");
            if (topBar) topBar.classList.add("scrolled");
        } else {
            if (header) header.classList.remove("scrolled");
            if (topBar) topBar.classList.remove("scrolled");
        }
    };

    window.addEventListener("scroll", handleScroll);
});
