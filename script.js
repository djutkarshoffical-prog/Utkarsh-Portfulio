/* 
===========================================
   ADVANCED PORTFOLIO SCRIPTS
===========================================
*/

// --- PRELOADER ---
window.addEventListener('load', () => {
    const preloader = document.querySelector('.preloader');
    setTimeout(() => {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 1000);
    }, 1500); // Wait 1.5s for initial effect
});


// --- CUSTOM CURSOR PARTICLES ---
const cursorDot = document.querySelector('.cursor-dot');
const trailCanvas = document.getElementById('cursor-trail-canvas');
const trailCtx = trailCanvas.getContext('2d');

let trailWidth = trailCanvas.width = window.innerWidth;
let trailHeight = trailCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    trailWidth = trailCanvas.width = window.innerWidth;
    trailHeight = trailCanvas.height = window.innerHeight;
});

const cursorParticles = [];
let mouseX = trailWidth / 2;
let mouseY = trailHeight / 2;
let lastMouseX = mouseX;
let lastMouseY = mouseY;

class CursorParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.life = 1;
        this.decay = Math.random() * 0.03 + 0.03; // Faster fade out
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.size -= 0.1;
    }
    draw() {
        trailCtx.fillStyle = `rgba(0, 240, 255, ${this.life * 0.5})`; // Lower opacity instead of shadow blur
        trailCtx.beginPath();
        trailCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        trailCtx.fill();
        // Removed shadowBlur as it causes severe performance lag on full-screen canvas
    }
}

window.addEventListener('mousemove', (e) => {
    lastMouseX = mouseX;
    lastMouseY = mouseY;
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
    
    const dx = mouseX - lastMouseX;
    const dy = mouseY - lastMouseY;
    const distance = Math.sqrt(dx*dx + dy*dy);
    
    const particleCount = Math.min(Math.floor(distance / 5), 3); // drastically reduced max particles
    
    if (distance > 0) {
        for(let i=0; i<particleCount; i++) {
            const lerpX = lastMouseX + dx * (i / particleCount);
            const lerpY = lastMouseY + dy * (i / particleCount);
            cursorParticles.push(new CursorParticle(lerpX, lerpY));
        }
    }
});

let frameCount = 0;
function animateCursorParticles() {
    trailCtx.clearRect(0, 0, trailWidth, trailHeight);
    
    frameCount++;
    // Emit idle smoke only every 4th frame to save CPU
    if (frameCount % 4 === 0) {
        cursorParticles.push(new CursorParticle(mouseX, mouseY));
    }
    
    for (let i = 0; i < cursorParticles.length; i++) {
        cursorParticles[i].update();
        if (cursorParticles[i].life <= 0 || cursorParticles[i].size <= 0) {
            cursorParticles.splice(i, 1);
            i--;
        } else {
            cursorParticles[i].draw();
        }
    }
    requestAnimationFrame(animateCursorParticles);
}
animateCursorParticles();

// Cursor hover effects on links/buttons
const hoverElements = document.querySelectorAll('a, button, .magnetic, .glass-card');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorDot.style.transform = "translate(-50%, -50%) scale(1.5)";
        cursorDot.style.backgroundColor = "var(--accent-secondary)";
        cursorDot.style.boxShadow = "0 0 10px 3px var(--accent-secondary), 0 0 20px 8px rgba(112, 0, 255, 0.6)";
    });
    el.addEventListener('mouseleave', () => {
        cursorDot.style.transform = "translate(-50%, -50%) scale(1)";
        cursorDot.style.backgroundColor = "#fff";
        cursorDot.style.boxShadow = "0 0 10px 3px var(--accent-primary), 0 0 20px 8px rgba(0, 240, 255, 0.6)";
    });
});


// --- MAGNETIC BUTTONS ---
const magneticEls = document.querySelectorAll('.magnetic');

magneticEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const position = el.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;
        
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });

    el.addEventListener('mouseout', () => {
        el.style.transform = `translate(0px, 0px)`;
    });
});


// --- 3D TILT EFFECT ---
const tiltEls = document.querySelectorAll('[data-tilt]');

tiltEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10; // Max rotation 10deg
        const rotateY = ((x - centerX) / centerX) * 10;
        
        el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        el.style.transition = "transform 0.5s ease";
    });
    
    el.addEventListener('mouseenter', () => {
        el.style.transition = "none";
    });
});


// --- SCROLL REVEAL ANIMATIONS (Intersection Observer) ---
const revealEls = document.querySelectorAll('.reveal');
const progressBars = document.querySelectorAll('.progress');
const counters = document.querySelectorAll('.counter');

const revealOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        
        // Add active class for CSS animations
        entry.target.classList.add('active');

        // Check if element is a progress bar container
        if (entry.target.classList.contains('skill-card')) {
            const bar = entry.target.querySelector('.progress');
            if (bar) {
                bar.style.width = bar.getAttribute('data-width');
            }
        }
        
        // Check if element contains stats counters
        if (entry.target.classList.contains('about-content')) {
            counters.forEach(counter => {
                const updateCount = () => {
                    const target = +counter.getAttribute('data-target');
                    const count = +counter.innerText;
                    const inc = target / 100; // Speed adjustment

                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc);
                        setTimeout(updateCount, 20);
                    } else {
                        counter.innerText = target + (target > 90 ? '%' : '+');
                    }
                };
                updateCount();
            });
        }
        
        observer.unobserve(entry.target);
    });
}, revealOptions);

revealEls.forEach(el => revealObserver.observe(el));


// --- NAVBAR BACKGROUND ON SCROLL ---
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});


// --- MOBILE MENU TOGGLE ---
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => {
    navLinks.classList.remove('active');
}));


// --- CANVAS PARTICLES BACKGROUND ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height, particles;

function initCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    particles = [];
    
    // Increased particle count slightly for a better effect
    for (let i = 0; i < window.innerWidth / 12; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2 + 0.5,
            vx: (Math.random() - 0.5) * 0.8, // Slightly faster for meteor feel
            vy: (Math.random() - 0.5) * 0.8,
            alpha: Math.random() * 0.5 + 0.2
        });
    }
}

function drawParticles() {
    ctx.clearRect(0, 0, width, height);
    
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 120) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(0, 240, 255, ${0.15 - dist/800})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    // Draw and move particles
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        
        // Bounce off walls
        if (p.x < 0 || p.x > width) p.vx = -p.vx;
        if (p.y < 0 || p.y > height) p.vy = -p.vy;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha})`;
        ctx.fill();
    });
    
    requestAnimationFrame(drawParticles);
}

window.addEventListener('resize', initCanvas);
initCanvas();
drawParticles();

// --- SWIPER PROJECTS INITIALIZATION ---
if (typeof Swiper !== 'undefined' && document.querySelector('.projects-swiper')) {
    
    // Fix loop getting stuck: Duplicate slides if there are few, so Swiper has enough content to loop seamlessly on wide screens.
    const swiperWrapper = document.querySelector('.projects-swiper .swiper-wrapper');
    const slides = swiperWrapper.querySelectorAll('.swiper-slide');
    if (slides.length > 0 && slides.length < 8) {
        slides.forEach(slide => {
            const clone = slide.cloneNode(true);
            swiperWrapper.appendChild(clone);
        });
    }

    const swiper = new Swiper('.projects-swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        slideToClickedSlide: true,
        coverflowEffect: {
            rotate: 30, // Angle of rotation
            stretch: 0,
            depth: 250, // Depth in 3D space
            modifier: 1,
            slideShadows: true,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        loop: true,
        autoplay: {
            delay: 3500,
            disableOnInteraction: false,
        }
    });
}
