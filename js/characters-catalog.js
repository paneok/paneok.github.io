// ==================== CHARACTERS CATALOG INTEGRATION ====================
// Определяем, считается ли персонаж новогодним
function isNewYearCharacter(character) {
    if (!character || !character.images) return false;

    const mainPath = (character.images.main || '').toLowerCase();
    const tags = (character.tags || []).join(' ').toLowerCase();
    const name = (character.name || '').toLowerCase();

    // Варианты определения: папка "Новый год", теги, ключевые слова в названии
    if (mainPath.includes('новый год')) return true;
    if (tags.includes('новый год')) return true;

    const keywords = ['дед мороз', 'снегуроч', 'снежинк', 'снежная королева', 'санта', 'эльф'];
    return keywords.some(keyword => name.includes(keyword));
}

// Вспомогательные функции для сортировки новогодних персонажей
function isPairCharacter(character) {
    const name = (character.name || '').toLowerCase();
    const tags = (character.tags || []).join(' ').toLowerCase();
    const mainPath = (character.images?.main || '').toLowerCase();

    return (
        name.startsWith('пара ') ||
        tags.includes('пара ') ||
        mainPath.includes('парные')
    );
}

function isDMCharacter(character) {
    const name = (character.name || '').toLowerCase();
    const tags = (character.tags || []).join(' ').toLowerCase();

    return (
        name.includes('дед мороз') ||
        name.startsWith('дм') ||
        tags.includes('дед мороз') ||
        tags.includes('дм') ||
        name.includes('санта') ||
        tags.includes('санта')
    );
}

function isSNCharacter(character) {
    const name = (character.name || '').toLowerCase();
    const tags = (character.tags || []).join(' ').toLowerCase();

    return (
        name.includes('снегуроч') ||
        name.startsWith('сн ') ||
        tags.includes('снегуроч') ||
        tags.includes('сн ') ||
        name.includes('снегурочка') ||
        tags.includes('снегурочка')
    );
}

// Кастомная сортировка: сначала пары, затем чередование ДМ / Сн, потом остальные
function sortNewYearCharacters(characters) {
    const pairs = [];
    const dms = [];
    const sns = [];
    const others = [];

    characters.forEach((ch) => {
        if (isPairCharacter(ch)) {
            pairs.push(ch);
        } else if (isDMCharacter(ch)) {
            dms.push(ch);
        } else if (isSNCharacter(ch)) {
            sns.push(ch);
        } else {
            others.push(ch);
        }
    });

    // Чередуем ДМ и Сн
    const dmSnAlternated = [];
    const maxLen = Math.max(dms.length, sns.length);
    for (let i = 0; i < maxLen; i++) {
        if (i < dms.length) dmSnAlternated.push(dms[i]);
        if (i < sns.length) dmSnAlternated.push(sns[i]);
    }

    return [...pairs, ...dmSnAlternated, ...others];
}

// Initialize characters system when DOM is ready
async function initializeCharactersCatalog() {
    try {
        const isNewYearPage = document.body.classList.contains('new-year-page');

        // Load characters data
        const allCharacters = await charactersRenderer.loadCharacters();

        let initialCharacters = allCharacters;
        if (isNewYearPage) {
            // Оставляем только новогодних персонажей для отдельной страницы
            initialCharacters = allCharacters.filter(isNewYearCharacter);

            // Кастомная сортировка: пары, затем чередование ДМ/Сн, затем остальные
            initialCharacters = sortNewYearCharacters(initialCharacters);

            charactersRenderer.characters = initialCharacters;
            charactersRenderer.filteredCharacters = [...initialCharacters];
        }

        // Обновляем счетчик "любимых персонажей" в блоке статистики (если он есть на странице)
        const favoriteCount = allCharacters.length;
        updateFavoriteCharactersStat(favoriteCount);

        // Initialize filter system только на основной странице каталога
        if (!isNewYearPage) {
            charactersFilter = new CharactersFilter(charactersRenderer);
        }

        // Initial render
        charactersRenderer.renderCharacters(initialCharacters);

        console.log('Characters catalog initialized successfully!');
    } catch (error) {
        console.error('Error initializing characters catalog:', error);
        charactersRenderer.showError();
    }
}

// Обновляет отображение количества "любимых персонажей" в блоке статистики
function updateFavoriteCharactersStat(count) {
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        const labelEl = card.querySelector('.stat-label');
        const numberEl = card.querySelector('.stat-number');
        if (!labelEl || !numberEl) return;

        if (labelEl.textContent.trim().includes('любимых персонажей')) {
            numberEl.textContent = count;
            // Если анимация счетчика уже проигралась, проигрываем заново с новым значением
            if (card.dataset.animated === 'true') {
                animateCounter(numberEl, String(count), 1500);
            }
        }
    });
}

// Инициализирует динамическую загрузку статистики на страницах без каталога персонажей
async function initDynamicStats() {
    const statsGrid = document.querySelector('.stats-grid');
    if (!statsGrid) return;
    
    // Если на странице нет сетки персонажей, но есть счетчики, загружаем данные для синхронизации
    if (!document.getElementById('characters-grid')) {
        try {
            const response = await fetch('data/characters-data.json');
            if (response.ok) {
                const data = await response.json();
                if (data && Array.isArray(data.characters)) {
                    updateFavoriteCharactersStat(data.characters.length);
                }
            }
        } catch (error) {
            console.error('Error loading dynamic statistics:', error);
        }
    }
}

// Characters grid view toggle (3 per row → 4 per row → 4 per row with square photos)
function initCharactersViewToggle() {
    const grid = document.getElementById('characters-grid');
    const toggleBtn = document.getElementById('view-toggle-btn');
    const section = grid ? grid.closest('.characters-section') : null;

    if (!grid || !toggleBtn) return;

    const modes = [
        {
            classes: ['view-3'],
            label: '3×',
            title: '3 карточки в ряд, вертикальные фото',
            wide: false
        },
        {
            classes: ['view-4'],
            label: '4×',
            title: '4 карточки в ряд, вертикальные фото',
            wide: true
        },
        {
            classes: ['view-4', 'view-4-square'],
            label: '4□',
            title: '4 карточки в ряд, квадратные фото',
            wide: true
        }
    ];

    let currentMode = 0;

    function applyMode() {
        grid.classList.remove('view-3', 'view-4', 'view-4-square');
        modes[currentMode].classes.forEach(cls => grid.classList.add(cls));

        // Управляем расширением секции на всю ширину только для режимов 4-в-ряд
        if (section) {
            if (modes[currentMode].wide) {
                section.classList.add('characters-section--wide');
            } else {
                section.classList.remove('characters-section--wide');
            }
        }

        const icon = toggleBtn.querySelector('.view-toggle-icon');
        if (icon) {
            icon.textContent = modes[currentMode].label;
        }

        toggleBtn.title = modes[currentMode].title;
        toggleBtn.setAttribute('aria-label', modes[currentMode].title);
    }

    toggleBtn.addEventListener('click', () => {
        currentMode = (currentMode + 1) % modes.length;
        applyMode();
    });

    // Устанавливаем начальный режим (3 карточки в ряд)
    applyMode();
}

// Initialize catalog if we're on a page with the characters grid
if (document.getElementById('characters-grid')) {
    const initCharactersFeatures = () => {
        initializeCharactersCatalog();
        initCharactersViewToggle();

        // Initialize programs renderer if programs grid exists
        if (document.getElementById('programs-grid') && window.programsRenderer) {
            window.programsRenderer.init();
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCharactersFeatures);
    } else {
        initCharactersFeatures();
    }
}

// ==================== IMAGE ZOOM WITH MOUSE FOLLOW ====================
// Эффект увеличения изображения с следованием за курсором
function initializeImageZoom() {
    const imageContainers = document.querySelectorAll('.character-image-container');

    // Проверяем, является ли устройство сенсорным
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    imageContainers.forEach(container => {
        const image = container.querySelector('.character-photo');

        if (!image) return;
        if (container._zoomInitialized) return;
        container._zoomInitialized = true;

        // Плавное увеличение без слежения за курсором: постоянный transform
        // устраняет дёрганье и лишние перерасчёты на каждом mousemove.
        if (!isTouchDevice) {
            let frame = 0;
            let pointerX = 0.5;
            let pointerY = 0.5;
            container.addEventListener('mouseenter', () => {
                image.style.transition = 'transform .15s ease-out';
                image.style.transform = 'scale(2.475)';
            });
            container.addEventListener('mousemove', (event) => {
                const rect = container.getBoundingClientRect();
                pointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
                pointerY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
                if (frame) return;
                frame = requestAnimationFrame(() => {
                    image.style.transformOrigin = `${(pointerX * 100).toFixed(1)}% ${(pointerY * 100).toFixed(1)}%`;
                    image.style.transform = 'scale(2.475)';
                    frame = 0;
                });
            });
            container.addEventListener('mouseleave', () => {
                if (frame) cancelAnimationFrame(frame);
                frame = 0;
                image.style.transition = 'transform .28s ease-out';
                image.style.transform = 'scale(1)';
                image.style.transformOrigin = '50% 50%';
            });
        }

        // Добавляем обработчик клика для открытия галереи (для ВСЕХ устройств)
        container.addEventListener('click', (e) => {
            console.log('Image clicked!');
            e.stopPropagation();
            const card = container.closest('.character-card');
            console.log('Card element:', card);
            const characterId = card ? card.getAttribute('data-character-id') : null;
            console.log('Character ID:', characterId);
            if (characterId) {
                openGalleryModal(characterId);
            } else {
                console.error('Character ID not found!');
            }
        });
    });
}

// ==================== GALLERY MODAL ====================
// Создаем модальное окно галереи
function createGalleryModal() {
    const modal = document.createElement('div');
    modal.className = 'gallery-modal';
    modal.innerHTML = `
        <div class="gallery-modal-overlay"></div>
        <div class="gallery-modal-content">
            <button class="gallery-close">&times;</button>

            <div class="gallery-body">
                <div class="gallery-info">
                    <h2 class="gallery-character-name"></h2>
                    <div class="gallery-character-description"></div>
                    <div class="gallery-character-details">
                        <div class="gallery-detail-item">
                            <span class="gallery-detail-icon">👶</span>
                            <div class="gallery-detail-content">
                                <div class="gallery-detail-label">Возраст</div>
                                <span class="gallery-detail-text age"></span>
                            </div>
                        </div>
                        <div class="gallery-detail-item">
                            <span class="gallery-detail-icon">👫</span>
                            <div class="gallery-detail-content">
                                <div class="gallery-detail-label">Для кого</div>
                                <span class="gallery-detail-text gender"></span>
                            </div>
                        </div>
                        <div class="gallery-detail-item">
                            <span class="gallery-detail-icon">🎮</span>
                            <div class="gallery-detail-content">
                                <div class="gallery-detail-label">Активности</div>
                                <span class="gallery-detail-text activities"></span>
                            </div>
                        </div>
                    </div>
                    <div class="gallery-pricing">
                        <div class="gallery-price-main">
                            <span class="gallery-price-label">от</span>
                            <span class="gallery-price-amount"></span>
                            <span class="gallery-price-currency">₽/час</span>
                        </div>
                        <div class="gallery-packages"></div>
                    </div>
                    <button class="btn btn-select gallery-select-btn" data-character-id="">
                        <span class="btn-select-checkbox">✓</span>
                        <span class="btn-select-text">Выбрать</span>
                    </button>
                </div>

                <div class="gallery-images">
                    <button class="gallery-prev">‹</button>
                    <button class="gallery-next">›</button>
                    <div class="gallery-main-image">
                        <img src="" alt="" class="gallery-current-image">
                    </div>
                    <div class="gallery-thumbnails"></div>
                    <div class="gallery-counter">
                        <span class="gallery-current">1</span> / <span class="gallery-total">1</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

// Получаем или создаем модальное окно
function getGalleryModal() {
    let modal = document.querySelector('.gallery-modal');
    if (!modal) {
        modal = createGalleryModal();
    }
    return modal;
}

// Открываем галерею для конкретного персонажа
let activeGalleryKeyboardHandler = null;

function openGalleryModal(characterId) {
    console.log('Opening gallery for character:', characterId);

    // Проверяем доступность данных
    if (!window.charactersRenderer || !window.charactersRenderer.characters) {
        console.error('Characters data not loaded yet');
        return;
    }

    console.log('Total characters loaded:', window.charactersRenderer.characters.length);

    // Преобразуем characterId в число, если это строка
    const numericId = parseInt(characterId);
    console.log('Looking for character ID:', numericId);

    // Находим данные персонажа
    const character = window.charactersRenderer.characters.find(c => c.id === numericId);
    console.log('Found character:', character);

    if (!character) {
        console.error('Character not found with ID:', numericId);
        console.log('Available character IDs:', window.charactersRenderer.characters.map(c => c.id));
        return;
    }

    if (!character.images || !character.images.main) {
        console.error('Character has no images:', character);
        // Показываем уведомление пользователю
        if (typeof showNotification === 'function') {
            showNotification('У этого персонажа пока нет фотографий', 'error');
        }
        return;
    }

    // Собираем все изображения - всегда начинаем с main
    const images = [character.images.main];

    // Добавляем дополнительные фотографии из галереи, если они есть
    if (character.images.gallery && Array.isArray(character.images.gallery) && character.images.gallery.length > 0) {
        images.push(...character.images.gallery);
    }

    // Убираем дубликаты (если main повторяется в gallery)
    const uniqueImages = [...new Set(images)];

    console.log('Total images:', uniqueImages.length, uniqueImages);

    const modal = getGalleryModal();

    // Элементы информации о персонаже
    const characterName = modal.querySelector('.gallery-character-name');
    const characterDescription = modal.querySelector('.gallery-character-description');
    const characterDetails = modal.querySelectorAll('.gallery-detail-text');
    const priceAmount = modal.querySelector('.gallery-price-amount');
    const packagesContainer = modal.querySelector('.gallery-packages');
    const selectBtn = modal.querySelector('.gallery-select-btn');

    // Элементы галереи
    const mainImage = modal.querySelector('.gallery-current-image');
    const thumbnailsContainer = modal.querySelector('.gallery-thumbnails');
    const currentCounter = modal.querySelector('.gallery-current');
    const totalCounter = modal.querySelector('.gallery-total');
    const prevBtn = modal.querySelector('.gallery-prev');
    const nextBtn = modal.querySelector('.gallery-next');
    const closeBtn = modal.querySelector('.gallery-close');
    const overlay = modal.querySelector('.gallery-modal-overlay');

    // Заполняем информацию о персонаже
    characterName.textContent = character.name;
    characterDescription.textContent = character.description.full || character.description.short;

    // Возраст
    const ageElement = modal.querySelector('.gallery-detail-text.age');
    ageElement.textContent = `${character.features.age} лет`;

    // Для кого (пол)
    const genderElement = modal.querySelector('.gallery-detail-text.gender');
    const genderLabels = {
        'boys': 'Для мальчиков',
        'girls': 'Для девочек',
        'unisex': 'Универсальные'
    };
    genderElement.textContent = genderLabels[character.features.gender] || 'Универсальные';

    // Активности
    const activitiesElement = modal.querySelector('.gallery-detail-text.activities');
    const activitiesLabels = {
        'active': 'Активные игры',
        'creative': 'Творчество',
        'magic': 'Фокусы',
        'dance': 'Танцы',
        'quest': 'Квесты'
    };
    const activities = character.features.activities.map(a => activitiesLabels[a] || a).join(', ');
    activitiesElement.textContent = activities;

    // Цена
    priceAmount.textContent = character.pricing.hourly.toLocaleString();

    // Пакеты
    packagesContainer.innerHTML = '';
    if (character.pricing.packages && character.pricing.packages.length > 0) {
        character.pricing.packages.forEach(pkg => {
            const pkgEl = document.createElement('div');
            pkgEl.className = 'gallery-package-item';
            pkgEl.innerHTML = `${pkg.duration} часа: <strong>${pkg.price.toLocaleString()}₽</strong>`;
            packagesContainer.appendChild(pkgEl);
        });
    }

    let currentIndex = 0;

    // Закрытие модального окна
    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        if (activeGalleryKeyboardHandler) {
            document.removeEventListener('keydown', activeGalleryKeyboardHandler);
            activeGalleryKeyboardHandler = null;
        }
    };

    // Установить ID персонажа для кнопки выбора
    selectBtn.setAttribute('data-character-id', character.id);

    // Проверить, выбран ли уже персонаж
    if (window.selectedCharacters && window.selectedCharacters.has(character.id)) {
        selectBtn.classList.add('selected');
        selectBtn.querySelector('.btn-select-text').textContent = 'Выбрано';
    }

    // Кнопка выбора
    selectBtn.onclick = (e) => {
        e.stopPropagation();
        if (window.charactersRenderer) {
            window.charactersRenderer.toggleSelection(character, selectBtn);

            // Обновить состояние кнопки
            if (window.selectedCharacters && window.selectedCharacters.has(character.id)) {
                selectBtn.classList.add('selected');
                selectBtn.querySelector('.btn-select-text').textContent = 'Выбрано';
            } else {
                selectBtn.classList.remove('selected');
                selectBtn.querySelector('.btn-select-text').textContent = 'Выбрать';
            }
        }
    };

    // Функция обновления изображения
    function updateImage(index) {
        currentIndex = index;
        mainImage.src = uniqueImages[index];
        currentCounter.textContent = index + 1;
        totalCounter.textContent = uniqueImages.length;

        // Сбрасываем масштаб при переключении фото
        if (typeof mainImage._pinchScale !== 'undefined') {
            mainImage._pinchScale = 1;
            mainImage.style.transform = 'scale(1)';
        }

        // Обновляем активную миниатюру
        document.querySelectorAll('.gallery-thumbnail').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    // Создаем миниатюры (только если больше 1 изображения)
    thumbnailsContainer.innerHTML = '';
    if (uniqueImages.length > 1) {
        uniqueImages.forEach((src, index) => {
            const thumb = document.createElement('div');
            thumb.className = 'gallery-thumbnail';
            thumb.innerHTML = `<img src="${src}" alt="Photo ${index + 1}" loading="lazy" decoding="async">`;
            thumb.addEventListener('click', () => updateImage(index));
            thumbnailsContainer.appendChild(thumb);
        });
    } else {
        // Если только одно изображение, скрываем миниатюры
        thumbnailsContainer.style.display = 'none';
    }

    // Показываем/скрываем кнопки навигации
    if (uniqueImages.length <= 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
    } else {
        prevBtn.style.display = 'flex';
        nextBtn.style.display = 'flex';
    }

    // Навигация
    prevBtn.onclick = () => {
        const newIndex = currentIndex > 0 ? currentIndex - 1 : uniqueImages.length - 1;
        updateImage(newIndex);
    };

    nextBtn.onclick = () => {
        const newIndex = currentIndex < uniqueImages.length - 1 ? currentIndex + 1 : 0;
        updateImage(newIndex);
    };

    // Обработчики закрытия
    closeBtn.onclick = closeModal;
    overlay.onclick = closeModal;

    // Клавиатурная навигация
    const handleKeyboard = (e) => {
        if (!modal.classList.contains('active')) return;

        if (e.key === 'ArrowLeft') prevBtn.click();
        if (e.key === 'ArrowRight') nextBtn.click();
        if (e.key === 'Escape') closeModal();
    };

    // Re-opening the modal must replace the previous handler rather than
    // accumulating a new closure on every open.
    if (activeGalleryKeyboardHandler) {
        document.removeEventListener('keydown', activeGalleryKeyboardHandler);
    }
    activeGalleryKeyboardHandler = handleKeyboard;
    document.addEventListener('keydown', activeGalleryKeyboardHandler);

    // Настраиваем pinch-to-zoom для основной фотографии на мобильных
    setupPinchToZoomForGalleryImage(mainImage);

    // Показываем модальное окно
    updateImage(0);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// ==================== GALLERY PINCH-TO-ZOOM (MOBILE) ====================
function setupPinchToZoomForGalleryImage(imgEl) {
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouchDevice || !imgEl) return;

    // Навешиваем жесты на контейнер, чтобы ловить касания по всей области фото
    const container = imgEl.closest('.gallery-main-image') || imgEl;

    // Не навешиваем обработчики повторно
    if (container._pinchZoomEnabled) return;
    container._pinchZoomEnabled = true;

    imgEl._pinchScale = 1;
    let startDistance = 0;
    let startScale = 1;

    const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

    const getDistance = (t1, t2) => {
        const dx = t1.clientX - t2.clientX;
        const dy = t1.clientY - t2.clientY;
        return Math.hypot(dx, dy);
    };

    const getMidpoint = (t1, t2) => ({
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
    });

    container.addEventListener('touchstart', function (e) {
        // один палец — даём обычный скролл страницы
        if (e.touches.length === 2) {
            e.preventDefault();
            startDistance = getDistance(e.touches[0], e.touches[1]);
            startScale = imgEl._pinchScale || 1;

            // Смещаем центр масштабирования к точке между пальцами
            const mid = getMidpoint(e.touches[0], e.touches[1]);
            const rect = imgEl.getBoundingClientRect();
            const originX = ((mid.x - rect.left) / rect.width) * 100;
            const originY = ((mid.y - rect.top) / rect.height) * 100;
            imgEl.style.transformOrigin = `${originX}% ${originY}%`;
        }
    }, { passive: false });

    container.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && startDistance > 0) {
            e.preventDefault();
            const newDistance = getDistance(e.touches[0], e.touches[1]);
            const scale = clamp(startScale * (newDistance / startDistance), 1, 3);
            imgEl._pinchScale = scale;
            imgEl.style.transform = `scale(${scale})`;
        }
        // один палец — не трогаем, пусть работает вертикальный скролл
    }, { passive: false });

    container.addEventListener('touchend', function (e) {
        if (e.touches.length < 2) {
            startDistance = 0;
            // При завершении жеста всегда возвращаем картинку к исходному масштабу
            imgEl._pinchScale = 1;
            imgEl.style.transform = 'scale(1)';
            imgEl.style.transformOrigin = '50% 50%';
        }
    });
}

// Инициализируем zoom эффект после загрузки персонажей
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initializeImageZoom, 500);
    });
} else {
    setTimeout(initializeImageZoom, 500);
}

// Переинициализируем после рендеринга персонажей
if (typeof window.charactersRenderer !== 'undefined') {
    const originalMethod = window.charactersRenderer.renderCharacters.bind(window.charactersRenderer);
    window.charactersRenderer.renderCharacters = function(...args) {
        originalMethod(...args);
        setTimeout(initializeImageZoom, 100);
    };
} else {
    // Если charactersRenderer еще не определен, ждем его инициализации
    const checkRenderer = setInterval(() => {
        if (typeof window.charactersRenderer !== 'undefined') {
            clearInterval(checkRenderer);
            const originalMethod = window.charactersRenderer.renderCharacters.bind(window.charactersRenderer);
            window.charactersRenderer.renderCharacters = function(...args) {
                originalMethod(...args);
                setTimeout(initializeImageZoom, 100);
            };
        }
    }, 100);
}

