/**
 * Age Adaptive Engine for "Енот в деле"
 * Smooth Native Age Hover with Zero Layout Shift
 */

const AGE_PROFILES = {
    all: {
        title: "Организация детских праздников в Санкт-Петербурге и ЛО с гарантией по договору",
        desc: "Более 280 любимых героев, чистые авторские костюмы и штатные артисты с актерским образованием. Проведем яркий день рождения дома, в садике, школе или лофте!",
        bullets: [
            { icon: "🚗", text: "Выезд в СПб и ЛО", bold: "(0 ₽ в КАД)" },
            { icon: "🎭", text: "Костюмы", bold: "1-в-1 как на фото" },
            { icon: "🎓", text: "Штатные артисты", bold: "с медкнижками" },
            { icon: "💳", text: "Оплата остатка", bold: "после праздника" }
        ],
        primaryCta: "Подобрать программу ↓",
        primaryLink: "#featured",
        targetFilter: "all",
        whatsappText: "Здравствуйте! Хочу рассчитать стоимость праздника в СПб"
    },
    baby: {
        title: "Деликатные первые праздники для малышей (2–4 года): без резких звуков и испуга",
        desc: "Мягкое знакомство, негромкая добрая музыка, тактильный поролоновый реквизит, мыльные пузыри и чуткие аниматоры с педагогическим образованием.",
        bullets: [
            { icon: "🧸", text: "Мягкий реквизит", bold: "без резких звуков" },
            { icon: "🐱", text: "Плюшевые герои", bold: "Три кота, Синий Трактор" },
            { icon: "🫧", text: "Нежные пузыри", bold: "и погружение" },
            { icon: "❤️", text: "Чуткие аниматоры", bold: "с педобразованием" }
        ],
        primaryCta: "Подобрать программу ↓",
        primaryLink: "#featured",
        targetFilter: "babies",
        whatsappText: "Здравствуйте! Хочу подобрать нежный праздник для малыша (2-4 года)"
    },
    kids: {
        title: "Сюжетные квесты и супергерои (5–7 лет): 100% погружение в мир любимых сказок",
        desc: "Захватывающие миссии, реалистичные костюмы 1-в-1 как в кино, крио-мороженое, серебряная дискотека и торжественная коронация именинника!",
        bullets: [
            { icon: "🦸", text: "Образы 1-в-1", bold: "Человек-паук, Эльза, Бамблби" },
            { icon: "🎯", text: "Сюжетный квест", bold: "с полосой препятствий" },
            { icon: "🍦", text: "Крио-мороженое", bold: "и научные фокусы" },
            { icon: "👑", text: "Коронация", bold: "и подарок имениннику" }
        ],
        primaryCta: "Подобрать программу ↓",
        primaryLink: "#featured",
        targetFilter: "boys",
        whatsappText: "Здравствуйте! Хочу заказать супергероя/принцессу и квест на 5-7 лет"
    },
    teens: {
        title: "Трендовые YouTube & TikTok челленджи, гейминг и неон (8–12 лет) без детских хороводов",
        desc: "Стильные Ведущие-Блогеры, баттлы «Кажется нащупал», «Кусни/Лизни», кнопки-брейнринги, неоновый свет и взрывные азотные эксперименты.",
        bullets: [
            { icon: "😎", text: "Ведущие-Блогеры", bold: "на волне с подростками" },
            { icon: "📦", text: "Челленджи", bold: "«Треш-бокс», «Кусни/Лизни»" },
            { icon: "✨", text: "Неон-пати", bold: "лазеры и светящийся грим" },
            { icon: "🎮", text: "Гейминг", bold: "Roblox, Brawl Stars, Уэнсдей" }
        ],
        primaryCta: "Подобрать программу ↓",
        primaryLink: "#featured",
        targetFilter: "trends",
        whatsappText: "Здравствуйте! Нужен стильный ведущий-блогер и челлендж-шоу для подростка 8-12 лет"
    },
    school: {
        title: "Масштабные праздники и выпускные для садиков и школ (15–35+ детей) с договором и безналом",
        desc: "Официальный договор, оплата по безналичному расчету для родкомитетов, медкнижки у всех 14 артистов, масштабное научное шоу и пушка с серебром.",
        bullets: [
            { icon: "📜", text: "Официальный договор", bold: "и безналичный расчет" },
            { icon: "👥", text: "Удержание внимания", bold: "до 35 детей в зале" },
            { icon: "🌪️", text: "Пушка с серебром", bold: "до 30 кг дискотеки" },
            { icon: "🩺", text: "Санкнижки", bold: "у каждого артиста" }
        ],
        primaryCta: "Подобрать программу ↓",
        primaryLink: "#featured",
        targetFilter: "shows",
        whatsappText: "Здравствуйте! Нужен расчет праздника/выпускного для группы в садике или класса в школе"
    }
};

let currentAge = 'all';

function triggerAgeAnimation(element) {
    if (!element) return;
    element.classList.remove('age-morph-fade');
    void element.offsetWidth; // Trigger reflow
    element.classList.add('age-morph-fade');
}

function setAgeProfile(ageKey, options = { save: true, filterCards: true }) {
    if (!AGE_PROFILES[ageKey]) ageKey = 'all';
    currentAge = ageKey;

    const profile = AGE_PROFILES[ageKey];

    // 1. Update Hero Zones Active State
    document.querySelectorAll('.hero-age-zone').forEach(zone => {
        if (zone.getAttribute('data-age') === ageKey) {
            zone.classList.add('active');
        } else {
            zone.classList.remove('active');
        }
    });

    // 2. Update Sticky Tabs Active State
    document.querySelectorAll('.sticky-age-tab').forEach(tab => {
        if (tab.getAttribute('data-age') === ageKey) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // 3. Dynamic Text Morph in Hero
    const titleEl = document.getElementById('hero-dynamic-title');
    const descEl = document.getElementById('hero-dynamic-desc');
    const primaryBtn = document.getElementById('hero-primary-btn');
    const whatsappBtn = document.getElementById('hero-whatsapp-btn');
    const bulletsContainer = document.getElementById('hero-bullets-grid');

    if (titleEl) {
        titleEl.textContent = profile.title;
        triggerAgeAnimation(titleEl);
    }

    if (descEl) {
        descEl.textContent = profile.desc;
        triggerAgeAnimation(descEl);
    }

    if (primaryBtn) {
        primaryBtn.textContent = profile.primaryCta;
        primaryBtn.href = profile.primaryLink;
    }

    if (whatsappBtn) {
        whatsappBtn.href = `https://wa.me/79944336803?text=${encodeURIComponent(profile.whatsappText)}`;
    }

    if (bulletsContainer) {
        bulletsContainer.innerHTML = profile.bullets.map(b => `
            <div class="hero-bullet-item">
                <span class="hero-bullet-icon">${b.icon}</span>
                <span>${b.text} <strong>${b.bold}</strong></span>
            </div>
        `).join('');
        triggerAgeAnimation(bulletsContainer);
    }

    // 4. Auto-filter Featured Section
    if (options.filterCards && profile.targetFilter) {
        const matchingTab = document.querySelector(`.featured-tab-btn[data-target="${profile.targetFilter}"]`);
        if (matchingTab) {
            matchingTab.click();
        } else if (profile.targetFilter === 'all') {
            const allTab = document.querySelector('.featured-tab-btn[data-target="all"]');
            if (allTab) allTab.click();
        }
    }

    // 5. Pre-select in Quiz
    const quizStep1 = document.querySelector('.quiz-step[data-step="1"]');
    if (quizStep1) {
        let quizAgeVal = '5–7 лет';
        if (ageKey === 'baby') quizAgeVal = '2–4 года';
        if (ageKey === 'kids') quizAgeVal = '5–7 лет';
        if (ageKey === 'teens') quizAgeVal = '8–12 лет';
        if (ageKey === 'school') quizAgeVal = 'Для класса';

        const opt = quizStep1.querySelector(`.quiz-option[data-value="${quizAgeVal}"]`);
        if (opt) {
            quizStep1.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        }
    }

    // 6. Save selection
    if (options.save) {
        try {
            sessionStorage.setItem('enot_selected_age', ageKey);
            const url = new URL(window.location);
            url.searchParams.set('age', ageKey);
            window.history.replaceState({}, '', url);
        } catch (e) {
            // Ignore storage restrictions
        }
    }
}

function initAgeAdaptive() {
    const heroZones = document.querySelectorAll('.hero-age-zone');

    // Attach Hover (mouseenter) & Click to Hero Zones
    // Hovering directly sets and keeps that age active without unwanted resets
    heroZones.forEach(zone => {
        const ageKey = zone.getAttribute('data-age');

        zone.addEventListener('mouseenter', () => {
            if (currentAge !== ageKey) {
                setAgeProfile(ageKey, { save: true, filterCards: true });
            }
        });

        zone.addEventListener('click', () => {
            setAgeProfile(ageKey, { save: true, filterCards: true });
        });
    });

    // Attach Click Handlers to Sticky Bar Tabs
    document.querySelectorAll('.sticky-age-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const ageKey = tab.getAttribute('data-age');
            setAgeProfile(ageKey, { save: true, filterCards: true });
        });
    });

    // Sticky Bar Visibility on Scroll
    const stickyBar = document.getElementById('sticky-age-bar');
    const heroSection = document.getElementById('home');

    if (stickyBar && heroSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    stickyBar.classList.add('is-visible');
                } else {
                    stickyBar.classList.remove('is-visible');
                }
            });
        }, { threshold: 0.1 });

        observer.observe(heroSection);
    }

    // Initial Age Load (from URL parameter or SessionStorage)
    const urlParams = new URLSearchParams(window.location.search);
    const urlAge = urlParams.get('age');
    const storedAge = sessionStorage.getItem('enot_selected_age');

    const initialAge = urlAge || storedAge || 'all';
    setAgeProfile(initialAge, { save: false, filterCards: true });
}

// Auto-run on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAgeAdaptive);
} else {
    initAgeAdaptive();
}
