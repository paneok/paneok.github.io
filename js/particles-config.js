// Particles Configuration with Continuous Confetti & Interactive Bursts
function initParticles() {
    const heroSection = document.querySelector('.hero');
    const particlesContainer = document.getElementById('particles-container');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !heroSection) return;

    // Fallback confetti if CDN is blocked
    if (typeof window.confetti === 'undefined') {
        window.confetti = ({ particleCount = 24, origin = { x: 0.5, y: 0.5 }, colors = ['#764ba2', '#ff6b9d', '#ffd700'], scalar = 1 } = {}) => {
            if (!document.body) return;
            if (!document.getElementById('local-confetti-styles')) {
                const style = document.createElement('style');
                style.id = 'local-confetti-styles';
                style.textContent = `
                    .local-confetti-piece { position: fixed; width: 8px; height: 12px; pointer-events: none; z-index: 1201; animation: local-confetti-fall var(--fall-time) ease-out forwards; will-change: transform, opacity; }
                    @keyframes local-confetti-fall { to { opacity: 0; transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--spin)); } }
                `;
                document.head.append(style);
            }
            const count = Math.min(80, Math.max(1, Math.round(particleCount)));
            for (let i = 0; i < count; i += 1) {
                const piece = document.createElement('i');
                const angle = Math.random() * Math.PI * 2;
                const distance = (80 + Math.random() * 220) * scalar;
                piece.className = 'local-confetti-piece';
                piece.style.left = `${origin.x * 100}%`;
                piece.style.top = `${origin.y * 100}%`;
                piece.style.background = colors[i % colors.length];
                piece.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
                piece.style.setProperty('--dy', `${Math.sin(angle) * distance + 140}px`);
                piece.style.setProperty('--spin', `${Math.round(Math.random() * 900 - 450)}deg`);
                piece.style.setProperty('--fall-time', `${1.1 + Math.random() * 0.8}s`);
                document.body.append(piece);
                window.setTimeout(() => piece.remove(), 2200);
            }
        };
    }

    if (window.__particlesInitialized) return;
    window.__particlesInitialized = true;

    const defaults = {
        startVelocity: 12,
        spread: 360,
        ticks: 90,
        zIndex: 1,
        disableForReducedMotion: true
    };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    let isHeroVisible = true;
    if ('IntersectionObserver' in window && heroSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isHeroVisible = entry.isIntersecting;
            });
        }, { threshold: 0.05 });
        observer.observe(heroSection);
    }

    // Continuous celebration stream (rich confetti & golden stars)
    const interval = setInterval(function() {
        if (document.hidden || !isHeroVisible || typeof confetti === 'undefined') {
            return;
        }

        // Multi-color festive confetti
        confetti({
            ...defaults,
            particleCount: 2,
            origin: {
                x: randomInRange(0.1, 0.9),
                y: Math.random() * 0.3 - 0.1
            },
            colors: ['#667eea', '#764ba2', '#f093fb', '#ff6b9d', '#ffd700', '#ff8fab', '#a855f7'],
            shapes: ['circle', 'square'],
            scalar: randomInRange(0.4, 0.75),
            drift: randomInRange(-0.25, 0.25)
        });

        // Golden stars stream
        confetti({
            ...defaults,
            particleCount: 2,
            origin: {
                x: randomInRange(0.1, 0.9),
                y: Math.random() * 0.3 - 0.1
            },
            colors: ['#ffd700', '#ffffff', '#ffed4e', '#fde047'],
            shapes: ['star'],
            scalar: randomInRange(0.5, 0.9),
            drift: randomInRange(-0.2, 0.2)
        });
    }, 900);

    // Click / tap celebration explosion
    heroSection.addEventListener('click', function(e) {
        if (e.target.closest('a') || e.target.closest('button') || typeof confetti === 'undefined') {
            return;
        }

        const rect = heroSection.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        confetti({
            particleCount: 50,
            spread: 85,
            origin: { x, y },
            colors: ['#667eea', '#764ba2', '#f093fb', '#ff6b9d', '#ffd700', '#ff8fab', '#f5576c', '#a855f7'],
            shapes: ['circle', 'square'],
            scalar: randomInRange(0.8, 1.4),
            startVelocity: 28,
            ticks: 120,
            zIndex: 1200
        });

        confetti({
            particleCount: 25,
            spread: 100,
            origin: { x, y },
            colors: ['#ffd700', '#fff', '#ffed4e', '#fde047'],
            shapes: ['star'],
            scalar: randomInRange(1.0, 1.8),
            startVelocity: 32,
            ticks: 140,
            zIndex: 1200
        });
    });

    window.addEventListener('pagehide', () => clearInterval(interval), { once: true });
}

// Defer non-critical particles initialization until browser is idle
if ('requestIdleCallback' in window) {
    window.addEventListener('load', () => {
        requestIdleCallback(initParticles, { timeout: 1500 });
    });
} else {
    window.addEventListener('load', () => {
        setTimeout(initParticles, 400);
    });
}
