// ==================== ANIMATED COUNTER FOR STATISTICS ====================
function animateCounter(element, target, duration = 2000) {
    let startTimestamp = null;
    const start = 0;

    // Поддержка чисел с пробелами тысячных разрядов (например "4 000+" -> "4000+")
    const sanitizedTarget = target.replace(/(\d)\s+(\d)/g, '$1$2').trim();
    const isFloat = sanitizedTarget.includes('.') && !isNaN(parseFloat(sanitizedTarget));
    const matches = sanitizedTarget.match(isFloat ? /\d+\.\d+/ : /\d+/);
    if (!matches) {
        element.textContent = target;
        return;
    }

    const numericTarget = isFloat ? parseFloat(matches[0]) : parseInt(matches[0], 10);
    const suffix = sanitizedTarget.replace(matches[0], '').trim();

    // Определяем шаг инкремента для оптимизации больших чисел
    const getIncrement = (current, target) => {
        const remaining = target - current;
        if (remaining > 1000) return 100;
        if (remaining > 100) return 10;
        if (remaining > 10) return 5;
        return 1;
    };

    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);

        let current = progress * (numericTarget - start) + start;

        if (isFloat) {
            current = Math.min(current, numericTarget);
            const formattedCurrent = current.toFixed(1);
            element.textContent = (formattedCurrent + (suffix ? ' ' + suffix : '')).trim();
        } else {
            let currentInt = Math.floor(current);
            if (currentInt < numericTarget) {
                const increment = getIncrement(currentInt, numericTarget);
                currentInt = Math.floor(currentInt / increment) * increment;
            }

            const formattedInt = currentInt.toLocaleString('ru-RU');
            element.textContent = (formattedInt + (suffix ? (suffix === '%' || suffix === '+' ? suffix : ' ' + suffix) : '')).trim();
        }

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.textContent = target; // Устанавливаем точное финальное значение
        }
    };
    window.requestAnimationFrame(step);
}

// Наблюдаем за счетчиками статистики
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.animated) {
            const statNumber = entry.target.querySelector('.stat-number');
            if (!statNumber) return;
            const targetValue = statNumber.textContent.trim();

            // Помечаем как анимированное
            entry.target.dataset.animated = 'true';

            // Если это гарантия 100%, не крутим счетчик, сразу оставляем 100%
            if (targetValue.includes('%') || entry.target.textContent.includes('гарантия')) {
                statNumber.textContent = '100%';
                return;
            }

            // Запускаем анимацию для остальных карточек
            animateCounter(statNumber, targetValue, 2500);
        }
    });
}, {
    threshold: 0.5
});

// Наблюдаем за всеми карточками статистики
document.querySelectorAll('.stat-card').forEach(card => {
    statsObserver.observe(card);
});

// ==================== DYNAMIC YEAR IN FOOTER ====================
const currentYear = new Date().getFullYear();
const footerYear = document.querySelector('.footer-bottom p');
if (footerYear) {
    footerYear.innerHTML = `&copy; ${currentYear} Мастерская праздников "Holiday". Все права защищены.`;
}

// ==================== LOADING ANIMATION ====================
// Убрано для предотвращения мерцания при перезагрузке страницы

// ==================== INTERACTIVE EMOJIS ====================
const emojis = document.querySelectorAll('.character-emoji, .program-emoji');

emojis.forEach(emoji => {
    emoji.addEventListener('mouseenter', function() {
        this.style.transition = 'transform 0.3s ease';
        this.style.transform = 'scale(1.3) rotate(15deg)';
    });

    emoji.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1) rotate(0deg)';
    });
});
