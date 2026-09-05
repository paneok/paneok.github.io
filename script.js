async function initDynamicHeaderHolidayButton() {
    const holidayLinks = document.querySelectorAll('.nav-link-new-year, .nav-item-new-year, .holiday-header-btn');
    if (holidayLinks.length === 0) return;

    let calendarEvents = [];

    try {
        const res = await fetch('data/holiday-calendar.json?v=20260810-header-holiday', { cache: 'no-store' });
        if (res.ok) {
            const data = await res.json();
            if (data && data.events && data.events.length > 0) {
                calendarEvents = data.events;
            }
        }
    } catch (e) {
        console.warn('Calendar JSON fetch failed, using fallback rules:', e);
    }

    if (calendarEvents.length === 0) {
        calendarEvents = [
            { slug: 'novy-god', title: '🎄 Новый год', monthStart: 11, dayStart: 18, monthEnd: 1, dayEnd: 15, fallbackUrl: 'new-year.html' },
            { slug: 'maslenitsa', title: '🥞 Масленица', monthStart: 2, dayStart: 1, monthEnd: 3, dayEnd: 2, fallbackUrl: 'catalog.html?filter=maslenitsa' },
            { slug: '23-fevralya', title: '🛡️ 23 февраля', monthStart: 2, dayStart: 10, monthEnd: 2, dayEnd: 24, fallbackUrl: 'catalog.html?filter=23-fevralya' },
            { slug: '8-marta', title: '🌷 8 марта', monthStart: 2, dayStart: 25, monthEnd: 3, dayEnd: 9, fallbackUrl: 'catalog.html?filter=8-marta' },
            { slug: 'vypusknoy-v-detskom-sadu', title: '🎓 Выпускной', monthStart: 4, dayStart: 15, monthEnd: 6, dayEnd: 5, fallbackUrl: 'catalog.html?category=vypusknoy' },
            { slug: 'den-znaniy', title: '🍁 1 сентября', monthStart: 8, dayStart: 1, monthEnd: 9, dayEnd: 5, fallbackUrl: 'den-znaniy.html' },
            { slug: 'prazdnik-oseni', title: '🍂 Праздник осени', monthStart: 9, dayStart: 6, monthEnd: 9, dayEnd: 30, fallbackUrl: 'prazdnik-oseni.html' },
            { slug: 'helloween', title: '🎃 Хэллоуин', monthStart: 10, dayStart: 1, monthEnd: 11, dayEnd: 1, fallbackUrl: 'catalog.html?filter=helloween' }
        ];
    }

    const now = new Date();
    const curMonth = now.getMonth() + 1; // 1-12
    const curDay = now.getDate();

    let activeEvent = null;
    for (const ev of calendarEvents) {
        let inRange = false;
        if (ev.monthStart <= ev.monthEnd) {
            inRange = (curMonth > ev.monthStart || (curMonth === ev.monthStart && curDay >= ev.dayStart)) &&
                      (curMonth < ev.monthEnd || (curMonth === ev.monthEnd && curDay <= ev.dayEnd));
        } else {
            inRange = (curMonth > ev.monthStart || (curMonth === ev.monthStart && curDay >= ev.dayStart)) ||
                      (curMonth < ev.monthEnd || (curMonth === ev.monthEnd && curDay <= ev.dayEnd));
        }
        if (inRange) {
            activeEvent = ev;
            break;
        }
    }

    if (activeEvent) {
        window.currentActiveHolidaySlug = activeEvent.slug;
        window.currentHolidayParticleSymbols = getSeasonalParticleSymbols(activeEvent.slug);
        holidayLinks.forEach(link => {
            link.textContent = activeEvent.title;
            link.setAttribute('href', activeEvent.fallbackUrl || `prazdniki/${activeEvent.slug}.html`);
        });
    }
}
// Инициализация всех компонентов при загрузке страницы
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initNavbarLogo();
        initDynamicHeaderHolidayButton();
        initRaccoonDiary();
        initTelegramTeamCircles();
        initDynamicStats();
        createHeroCharacterSilhouettes();
        updateWorkYearsStat();
        initHolidayGallery();
    });
} else {
    initNavbarLogo();
    initDynamicHeaderHolidayButton();
    initRaccoonDiary();
    initTelegramTeamCircles();
    initDynamicStats();
    createHeroCharacterSilhouettes();
    updateWorkYearsStat();
    initHolidayGallery();
}
