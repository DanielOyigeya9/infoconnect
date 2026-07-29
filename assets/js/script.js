/* ===========================================
   INFOCONNECT
   Main JavaScript File
=========================================== */

document.addEventListener("DOMContentLoaded", () => {

    initNavbar();
    initSmoothScrolling();
    initHeroAnimations();

});

/* ===========================================
   Navbar Scroll Effect
=========================================== */

function initNavbar() {

    const header = document.querySelector(".header");

    window.addEventListener("scroll", () => {

        if (window.scrollY > 30) {

            header.style.background = "rgba(255,255,255,.95)";
            header.style.boxShadow = "0 10px 30px rgba(15,23,42,.08)";

        }

        else {

            header.style.background = "rgba(255,255,255,.80)";
            header.style.boxShadow = "none";

        }

    });

}

/* ===========================================
   Smooth Scrolling
=========================================== */

function initSmoothScrolling() {

    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        link.addEventListener("click", function (e) {

            const target = document.querySelector(this.getAttribute("href"));

            if (!target) return;

            e.preventDefault();

            target.scrollIntoView({

                behavior: "smooth"

            });

        });

    });

}

/* ===========================================
   Hero Fade Animation
=========================================== */

function initHeroAnimations() {

    const heroLeft = document.querySelector(".hero-left");
    const heroRight = document.querySelector(".hero-right");

    heroLeft.style.opacity = "0";
    heroRight.style.opacity = "0";

    heroLeft.style.transform = "translateY(40px)";
    heroRight.style.transform = "translateY(40px)";

    setTimeout(() => {

        heroLeft.style.transition = "1s ease";
        heroRight.style.transition = "1s ease";

        heroLeft.style.opacity = "1";
        heroRight.style.opacity = "1";

        heroLeft.style.transform = "translateY(0)";
        heroRight.style.transform = "translateY(0)";

    }, 200);

}

/* ===========================================
   Button Hover Glow
=========================================== */

const buttons = document.querySelectorAll(".btn-primary");

buttons.forEach(button => {

    button.addEventListener("mouseenter", () => {

        button.style.transform = "translateY(-4px) scale(1.03)";

    });

    button.addEventListener("mouseleave", () => {

        button.style.transform = "translateY(0) scale(1)";

    });

});

/* ===========================================
   Dashboard Card Tilt
=========================================== */

const card = document.querySelector(".dashboard-card");

if (card) {

    card.addEventListener("mousemove", (e) => {

        const rect = card.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const rotateY = ((x / rect.width) - 0.5) * 12;
        const rotateX = ((y / rect.height) - 0.5) * -12;

        card.style.transform = `
            perspective(1000px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
        `;

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform = `
            perspective(1000px)
            rotateX(0deg)
            rotateY(0deg)
        `;

    });

}

/* ===========================================
   Floating Background Blobs
=========================================== */

createBlob();
createBlob();

function createBlob() {

    const blob = document.createElement("div");

    blob.className = "floating-blob";

    blob.style.left = Math.random() * 90 + "%";
    blob.style.top = Math.random() * 80 + "%";

    blob.style.animationDuration = (12 + Math.random() * 10) + "s";

    document.body.appendChild(blob);

}/*=============================
FAQ
=============================*/

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach(item=>{

const question=item.querySelector(".faq-question");

question.addEventListener("click",()=>{

faqItems.forEach(i=>{

if(i!==item){

i.classList.remove("active");

}

});

item.classList.toggle("active");

});

});

lucide.createIcons();

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
}, {
    threshold: 0.15
});

document.querySelectorAll("section").forEach(section => {
    section.classList.add("hidden");
    observer.observe(section);
});

/*==========================
Sticky Navigation
==========================*/

const header = document.getElementById("header");

window.addEventListener("scroll", () => {

    if(window.scrollY > 40){

        header.classList.add("scrolled");

    }else{

        header.classList.remove("scrolled");

    }

});
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-menu a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const top = section.offsetTop - 120;
        const height = section.offsetHeight;

        if(window.scrollY >= top){

            current = section.getAttribute("id");

        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if(link.getAttribute("href") === "#" + current){

            link.classList.add("active");

        }

    });

});