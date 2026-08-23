// ==================== BUTTON CLICK EFFECTS ====================
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        // Create ripple effect
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        Object.assign(ripple.style, {
            position: 'absolute',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.6)',
            transform: 'scale(0)',
            animation: 'ripple-effect 0.6s ease-out',
            pointerEvents: 'none'
        });

        this.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add ripple animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple-effect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Floating Multi-Messenger Widget (FAB)
(function initFabWidget() {
    const widget = document.getElementById('fab-messenger-widget');
    const mainBtn = document.getElementById('fab-main-btn');
    if (!widget || !mainBtn) return;

    mainBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = widget.classList.toggle('is-open');
        mainBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
        if (!widget.contains(e.target)) {
            widget.classList.remove('is-open');
            mainBtn.setAttribute('aria-expanded', 'false');
        }
    });
})();
