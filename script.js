// --- UTILITIES ---
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// --- INITIALIZATION ---
document.getElementById('year').textContent = new Date().getFullYear();
const cursor = document.getElementById('cursor');
const mainVeil = document.getElementById('main-veil');
const heroSection = $('#hero');

// --- CURSOR & TORCH EFFECT ---
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let cx = mx, cy = my;
const SMOOTHING_FACTOR = 0.2;

if (mainVeil && cursor) {
    
    function animateCursor() {
        cx += (mx - cx) * SMOOTHING_FACTOR;
        cy += (my - cy) * SMOOTHING_FACTOR;

        cursor.style.left = cx + 'px';
        cursor.style.top = cy + 'px';

        // Convert pixel coordinates to percentage for proper scaling
        const percentX = (cx / window.innerWidth) * 100;
        const percentY = (cy / window.innerHeight) * 100;

        // Update CSS custom properties with percentage values
        document.documentElement.style.setProperty('--cx', `${percentX}%`);
        document.documentElement.style.setProperty('--cy', `${percentY}%`);

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // --- EVENT LISTENERS ---
    window.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
    });

    window.addEventListener('touchmove', e => {
        const t = e.touches[0];
        mx = t.clientX;
        my = t.clientY;
    }, { passive: true });

    // Handle window resize to recalculate percentages
    window.addEventListener('resize', () => {
        const percentX = (cx / window.innerWidth) * 100;
        const percentY = (cy / window.innerHeight) * 100;
        document.documentElement.style.setProperty('--cx', `${percentX}%`);
        document.documentElement.style.setProperty('--cy', `${percentY}%`);
    });

    document.body.addEventListener('mouseleave', () => { if (cursor) cursor.style.opacity = 0; });
    document.body.addEventListener('mouseenter', () => { if (cursor) cursor.style.opacity = 1; });
    
    ['a', 'button', 'input', 'textarea', '.btn', '.project'].forEach(s => $$(s).forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    }));

    mainVeil.style.pointerEvents = 'none';

}

// --- NAVIGATION ---
document.querySelectorAll('.nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetElement = document.querySelector(this.getAttribute('href'));
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// --- PAGE INTERACTIVITY ---
$$('.skill-card').forEach(card => {
    const maxTilt = 15;
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const tiltY = (x / rect.width - 0.5) * maxTilt * 2;
        const tiltX = (0.5 - y / rect.height) * maxTilt * 2;
        card.style.transition = 'transform 0.1s ease-out';
        card.style.transform = `scale(1.05) perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
        card.style.setProperty('--card-cx', `${x}px`);
        card.style.setProperty('--card-cy', `${y}px`);
    });
    card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        card.style.transform = 'scale(1) perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
});

$$('.flip').forEach(card => {
    let enterTimer = null, leaveTimer = null;
    card.addEventListener('mouseenter', () => {
        clearTimeout(leaveTimer);
        enterTimer = setTimeout(() => card.classList.add('flip-active'), 80);
    });
    card.addEventListener('mouseleave', () => {
        clearTimeout(enterTimer);
        leaveTimer = setTimeout(() => card.classList.remove('flip-active'), 120);
    });
});

const style = document.createElement('style');
style.innerHTML = `
    .flip:not(.flip-active) .card-inner { transform: rotateY(0deg); }
    .flip.flip-active .card-inner { transform: rotateY(180deg); }
`;
document.head.appendChild(style);

const io = new IntersectionObserver((entries) => {
    entries.forEach(ent => {
        if (ent.isIntersecting) ent.target.classList.add('in-view');
    });
}, { threshold: 0.18 });
$$('[data-animate]').forEach(el => io.observe(el));

// --- ACCESSIBILITY & HELPERS ---
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (mainVeil) mainVeil.style.display = 'none';
    if (cursor) cursor.style.display = 'none';
}

window.addEventListener('keydown', e => {
    if (e.key === 't') {
        if (mainVeil) {
            mainVeil.style.opacity = mainVeil.style.opacity === '0' ? '1' : '0';
        }
    }
});

// Loading Screen Logic
window.addEventListener('load', () => {
    setTimeout(() => {
        const loadingScreen = $('#loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }, 1500); // 1.5-second delay
});

// Particle Creation
function createParticles() {
    const particlesContainer = $('#particles');
    if (!particlesContainer) return;
    const particleCount = 30;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}
createParticles(); // Create particles on script load

// Scroll Progress Bar
function updateProgressBar() {
    const progressBar = $('#progress-bar');
    if (!progressBar) return;
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / scrollHeight) * 100;
    progressBar.style.width = progress + '%';
}
window.addEventListener('scroll', updateProgressBar);
