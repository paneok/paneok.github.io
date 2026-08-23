// ==================== SEASONAL PARTICLES FROM HEADER BUTTON ====================
function getSeasonalParticleSymbols(slug) {
    if (slug) {
        if (slug.includes('znaniy') || slug.includes('osen')) return ['🍁', '🍂', '🍃', '✏️'];
        if (slug.includes('helloween')) return ['🎃', '🦇', '👻', '✨'];
        if (slug.includes('novy-god') || slug.includes('rozhdestvo') || slug.includes('kanikuly')) return ['❄', '✨', '⭐'];
        if (slug.includes('maslenitsa')) return ['🥞', '☀️', '✨'];
        if (slug.includes('8-marta') || slug.includes('vesny')) return ['🌷', '🌸', '✨'];
        if (slug.includes('23-fevralya')) return ['🛡️', '⭐', '🎖️'];
        if (slug.includes('vypusknoy') || slug.includes('zvonok')) return ['🎓', '🔔', '🎈', '✨'];
        if (slug.includes('detey') || slug.includes('neptuna') || slug.includes('lagern')) return ['🎈', '☀️', '💦', '✨'];
    }

    // Default seasonal symbols by month if no slug specified
    const month = new Date().getMonth() + 1;
    if (month === 8 || month === 9 || month === 10) return ['🍁', '🍂', '🍃'];
    if (month === 12 || month === 1 || month === 2) return ['❄', '✨', '⭐'];
    if (month >= 3 && month <= 5) return ['🌸', '🌷', '✨'];
    return ['🎈', '☀️', '✨'];
}

function createSnowFromButton() {
    const holidayButtons = Array.from(document.querySelectorAll('.mobile-holiday-btn, .nav-link-new-year, .nav-item-new-year'));
    const newYearButton = holidayButtons.find(button => {
        const rect = button.getBoundingClientRect();
        return window.getComputedStyle(button).display !== 'none' && rect.width > 0 && rect.height > 0;
    });
    const header = document.querySelector('.header');

    if (!newYearButton || !header) {
        return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const isMobileHeader = newYearButton.classList.contains('mobile-holiday-btn');

    // Добавляем CSS для падающих элементов кнопки
    if (!document.querySelector('#button-snow-styles')) {
        const snowStyle = document.createElement('style');
        snowStyle.id = 'button-snow-styles';
        snowStyle.textContent = `
            .button-snowflake {
                position: absolute;
                font-size: 12px;
                color: #ffffff;
                pointer-events: none;
                z-index: 5;
                opacity: 0;
                text-shadow: 0 0 6px rgba(255,255,255,0.8);
                will-change: transform, opacity;
                animation-fill-mode: forwards;
            }

            @keyframes buttonSnowFall {
                0% {
                    transform: translate3d(0, 0, 0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translate3d(var(--drift, 0px), var(--fall-distance, 80px), 0) rotate(var(--spin, 180deg));
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(snowStyle);
    }

    let snowActive = true;

    function isHeaderVisible() {
        if (header.classList.contains('header-hidden')) return false;
        if (header.style.transform && header.style.transform.includes('-100%')) return false;
        return true;
    }

    window.addEventListener('scroll', () => {
        if (!isHeaderVisible()) {
            header.querySelectorAll('.button-snowflake').forEach(el => el.remove());
        }
    }, { passive: true });

    const minInterval = isMobileHeader ? 240 : 60;
    const maxInterval = isMobileHeader ? 400 : 150;

    function spawnSnowflake() {
        if (!snowActive) return;

        if (!isHeaderVisible()) {
            setTimeout(spawnSnowflake, 300);
            return;
        }

        const buttonRect = newYearButton.getBoundingClientRect();
        if (buttonRect.width === 0 || buttonRect.height === 0 || buttonRect.bottom < 0) {
            setTimeout(spawnSnowflake, 300);
            return;
        }
        const headerRect = header.getBoundingClientRect();

        const symbols = window.currentHolidayParticleSymbols || getSeasonalParticleSymbols(window.currentActiveHolidaySlug);
        const batchCount = isMobileHeader ? 1 : 2 + Math.floor(Math.random() * 3);

        for (let i = 0; i < batchCount; i++) {
            const snowflake = document.createElement('div');
            snowflake.className = 'button-snowflake';
            const symbol = symbols[Math.floor(Math.random() * symbols.length)];
            snowflake.textContent = symbol;

            const isEmoji = symbol !== '❄';
            const size = isEmoji ? (11 + Math.random() * 6) : (5 + Math.random() * 4);
            snowflake.style.fontSize = `${size}px`;

            const randomX = Math.random() * buttonRect.width;
            const startX = (buttonRect.left - headerRect.left) + randomX;
            const startY = (buttonRect.bottom - headerRect.top) - 6 + Math.random() * 6;

            snowflake.style.left = `${startX}px`;
            snowflake.style.top = `${startY}px`;

            const duration = (isMobileHeader ? 900 : 1000) + Math.random() * 1000;
            const drift = (Math.random() - 0.5) * (isMobileHeader ? 70 : 140);
            const maxFall = Math.max(40, headerRect.height - 10);
            const fallDistance = 40 + Math.random() * (maxFall - 40);
            const spin = (Math.random() - 0.5) * 360;

            snowflake.style.animation = `buttonSnowFall ${duration}ms linear forwards`;
            snowflake.style.setProperty('--drift', `${drift}px`);
            snowflake.style.setProperty('--fall-distance', `${fallDistance}px`);
            snowflake.style.setProperty('--spin', `${spin}deg`);

            header.appendChild(snowflake);

            setTimeout(() => {
                if (snowflake.parentNode) {
                    snowflake.parentNode.removeChild(snowflake);
                }
            }, duration + 200);
        }

        if (snowActive) {
            const nextDelay = minInterval + Math.random() * (maxInterval - minInterval);
            setTimeout(spawnSnowflake, nextDelay);
        }
    }

    spawnSnowflake();
}

// Запускаем сезонные конфетти кнопки только в idle-период
if ('requestIdleCallback' in window) {
    window.addEventListener('load', () => {
        requestIdleCallback(createSnowFromButton, { timeout: 1500 });
    });
} else {
    window.addEventListener('load', () => {
        setTimeout(createSnowFromButton, 500);
    });
}

// ==================== CONSOLE MESSAGE ====================
console.log('%c✨ Волшебный Праздник ✨', 'font-size: 20px; color: #ff6b9d; font-weight: bold;');
console.log('%cСоздано с любовью для незабываемых детских праздников!', 'font-size: 14px; color: #764ba2;');

// ==================== ORDER BUTTON HANDLERS ====================
document.querySelectorAll('.btn-secondary, .btn-outline').forEach(button => {
    button.addEventListener('click', function(e) {
        if (this.textContent.includes('Заказать')) {
            e.preventDefault();
            showNotification('Отлично! Прокрутите страницу вниз, чтобы заполнить форму заказа.', 'success');
            setTimeout(() => {
                document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
            }, 1000);
        }
    });
});
