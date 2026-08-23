// ==================== DYNAMIC BACKGROUND RACCOONS GENERATOR ====================
const RACCOON_IMAGES = [
    'енот/Идея.webp',
    'енот/Спит.webp',
    'енот/большой палец вверх.webp',
    'енот/восторг.webp',
    'енот/доволен НГ.webp',
    'енот/конфити.webp',
    'енот/любит.webp',
    'енот/пицца.webp',
    'енот/подарок.webp',
    'енот/подмигивает.webp',
    'енот/праздничный список.webp',
    'енот/смеется.webp',
    'енот/смущение.webp',
    'енот/танцует.webp',
    'енот/тихо НГ.webp',
    'енот/тортик.webp'
];

function randomizeBackgroundRaccoons() {
    document.querySelectorAll('.contact-section .page-decor-raccoon').forEach(el => el.remove());
    // Контактная форма должна оставаться чистой: декоративные изображения
    // в ней перекрывают поля и показываются поверх секции на мобильных.
    const sections = document.querySelectorAll(
        '.stats-section, .raccoon-diary-section, .holiday-gallery-section, .team-section, .values-section'
    );
    
    sections.forEach((section, sectionIndex) => {
        // 1. Очищаем старых енотов
        const existingRaccoons = section.querySelectorAll('.page-decor-raccoon');
        existingRaccoons.forEach(el => el.remove());
        
        // 2. Высота секции
        const sectionHeight = section.offsetHeight || section.scrollHeight || 600;
        
        // 3. Количество енотов
        // Несколько равномерно распределённых енотов вместо одного
        // случайного элемента на весь блок.
        const count = Math.min(8, Math.max(2, Math.round(sectionHeight / 400)));
        
        // Перемешиваем и создаем
        const shuffledImages = [...RACCOON_IMAGES].sort(() => Math.random() - 0.5);
        
        // 4. Создаем
        for (let i = 0; i < count; i++) {
            const raccoon = document.createElement('img');
            raccoon.className = 'page-decor-raccoon';
            
            // Картинка
            const imgPath = shuffledImages[i % shuffledImages.length];
            raccoon.src = imgPath;
            raccoon.alt = 'Енот';
            
            // Анимация (float-anim-1 или float-anim-2)
            raccoon.classList.add((sectionIndex + i) % 2 === 0 ? 'float-anim-1' : 'float-anim-2');
            
            // Расчет top положения
            const segmentMin = (i / count) * 100 + 4;
            const segmentMax = ((i + 1) / count) * 100 - 8;
            const randomTop = (Math.random() * (segmentMax - segmentMin) + segmentMin).toFixed(1);
            
            // Положение (лево / право) и отступ
            const isLeft = (sectionIndex + i) % 2 === 0;
            const randomEdge = (Math.random() * 5 + 2).toFixed(1);
            
            raccoon.style.top = `${randomTop}%`;
            
            if (isLeft) {
                raccoon.style.left = `${randomEdge}%`;
            } else {
                raccoon.style.right = `${randomEdge}%`;
            }
            
            // Задержка анимации
            raccoon.style.animationDelay = `${Math.random() * 5}s`;
            
            // Вставляем енота
            section.insertBefore(raccoon, section.firstChild);
        }
    });
}

// Инициализация фоновых енотов
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', randomizeBackgroundRaccoons);
} else {
    randomizeBackgroundRaccoons();
}

// ==================== DYNAMIC NAVBAR LOGO ====================
function initNavbarLogo() {
    const logoImgs = document.querySelectorAll('.logo-img');
    if (logoImgs.length === 0) return;
    
    const randomRaccoon = RACCOON_IMAGES[Math.floor(Math.random() * RACCOON_IMAGES.length)];
    
    logoImgs.forEach(img => {
        img.style.opacity = '0';
        
        const onLoad = () => {
            img.style.opacity = '1';
            img.removeEventListener('load', onLoad);
        };
        img.addEventListener('load', onLoad);
        
        const onError = () => {
            img.src = 'images/енот в деле.webp';
            img.style.opacity = '1';
            img.removeEventListener('error', onError);
        };
        img.addEventListener('error', onError);
        
        img.src = randomRaccoon;
        
        if (img.complete) {
            img.style.opacity = '1';
        }
    });
}

