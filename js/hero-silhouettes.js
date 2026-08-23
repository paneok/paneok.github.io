// ==================== HERO CHARACTER SILHOUETTES ====================
const HERO_SILHOUETTE_IMAGES = [
    'images/без фона костюмы/Бэтмен-Photoroom.webp',
    'images/без фона костюмы/Вампир Дракула-Photoroom.webp',
    'images/без фона костюмы/Гвен Стейси-Photoroom.webp',
    'images/без фона костюмы/Гринч-Photoroom.webp',
    'images/без фона костюмы/Дарт Вейдер-Photoroom.webp',
    'images/без фона костюмы/Игра в кальмара-Photoroom.webp',
    'images/без фона костюмы/Как приручить дракона Беззубик-Photoroom.webp',
    'images/без фона костюмы/Леди баг 2-Photoroom.webp',
    'images/без фона костюмы/Принцесса Золушка-Photoroom.webp',
    'images/без фона костюмы/Роза Барбоскина-Photoroom.webp',
    'images/без фона костюмы/Семейка Аддамс Венсдей-Photoroom.webp',
    'images/без фона костюмы/Три кота Карамелька-Photoroom.webp',
    'images/без фона костюмы/Фъерк облачко 1-Photoroom.webp',
    'images/без фона костюмы/Хаги Ваги 1-Photoroom.webp',
    'images/без фона костюмы/Цифровой цирк Помни-Photoroom.webp',
    'images/без фона костюмы/Человек паук-Photoroom.webp'
];

function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

function shuffled(list) {
    return [...list].sort(() => Math.random() - 0.5);
}

function createHeroCharacterSilhouettes() {
    const container = document.querySelector('.hero-characters');
    if (!container) return;

    // Clear previous silhouettes
    container.innerHTML = '';

    const zones = [
        { class: 'hero-character-left', opacity: [0.75, 0.90] },
        { class: 'hero-character-right', opacity: [0.75, 0.90] },
        { class: 'hero-character-top-left', opacity: [0.65, 0.80] },
        { class: 'hero-character-top-right', opacity: [0.65, 0.80] },
        { class: 'hero-character-bottom-left', opacity: [0.55, 0.70] },
        { class: 'hero-character-bottom-right', opacity: [0.55, 0.70] }
    ];

    const shuffledImages = shuffled(HERO_SILHOUETTE_IMAGES);
    const fragment = document.createDocumentFragment();

    zones.forEach((zone, index) => {
        if (index >= shuffledImages.length) return;

        const img = document.createElement('img');
        const targetOpacity = randomBetween(zone.opacity[0], zone.opacity[1]).toFixed(2);
        
        img.src = shuffledImages[index];
        img.alt = '';
        img.decoding = 'async';
        img.className = `hero-character ${zone.class}`;
        img.style.setProperty('--hero-character-opacity', targetOpacity);
        
        img.style.animationDelay = `${randomBetween(-7, 0).toFixed(2)}s`;
        img.style.animationDuration = `${randomBetween(6.5, 9.5).toFixed(2)}s`;

        img.addEventListener('load', () => {
            img.classList.add('hero-character-loaded');
        }, { once: true });

        img.addEventListener('error', () => {
            img.remove();
        }, { once: true });

        if (img.complete) {
            img.classList.add('hero-character-loaded');
        }

        fragment.appendChild(img);
    });

    container.appendChild(fragment);
}

let heroSilhouetteMobileState = window.matchMedia('(max-width: 768px)').matches;
window.addEventListener('resize', () => {
    const nextMobileState = window.matchMedia('(max-width: 768px)').matches;
    if (nextMobileState !== heroSilhouetteMobileState) {
        heroSilhouetteMobileState = nextMobileState;
        createHeroCharacterSilhouettes();
    }
});

// Обновляет отображение "лет профессиональной деятельности" и "проведенных праздников" в блоке статистики
function updateWorkYearsStat() {
    const startDate = new Date('2017-09-01');
    const currentDate = new Date();
    const diffTime = currentDate - startDate;
    
    // 1. Расчет лет профессиональной деятельности
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
    const wholeYears = Math.round(diffYears);
    
    const getYearsPlural = (num) => {
        const n = Math.abs(num) % 100;
        const lastDigit = n % 10;
        if (n > 10 && n < 20) return 'лет';
        if (lastDigit === 1) return 'год';
        if (lastDigit >= 2 && lastDigit <= 4) return 'года';
        return 'лет';
    };

    const yearsText = `${wholeYears} ${getYearsPlural(wholeYears)}`;

    // 2. Расчет проведенных праздников (1.3 праздника в день)
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    const calculatedHolidays = Math.floor(diffDays * 1.3);
    const holidaysText = `${calculatedHolidays}`;

    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        const labelEl = card.querySelector('.stat-label');
        const numberEl = card.querySelector('.stat-number');
        if (!labelEl || !numberEl) return;

        const labelText = labelEl.textContent.trim();

        if (labelText.includes('профессиональной деятельности')) {
            numberEl.textContent = yearsText;
            
            // Если анимация уже проигрывалась, перезапускаем с новым значением
            if (card.dataset.animated === 'true') {
                animateCounter(numberEl, yearsText, 2500);
            }
        } else if (labelText.includes('проведенных праздников')) {
            numberEl.textContent = holidaysText;

            // Если анимация уже проигрывалась, перезапускаем с новым значением
            if (card.dataset.animated === 'true') {
                animateCounter(numberEl, holidaysText, 2500);
            }
        }
    });
}
