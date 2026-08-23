// ==================== SMOOTH SCROLLING ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        const target = document.querySelector(href);
        if (target) {
            // Для секции персонажей прокручиваем к панели фильтров
            if (href === '#characters') {
                const filtersPanel = document.querySelector('.filters-panel');
                if (filtersPanel) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = filtersPanel.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                } else {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            } else {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// ==================== MOBILE MENU ====================
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenu = document.querySelector('.nav-menu');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const isOpen = navMenu.classList.contains('active');
        mobileMenuBtn.textContent = isOpen ? '✕' : '☰';
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });
}

// ==================== HEADER SCROLL EFFECT ====================
let lastScroll = 0;
let ticking = false;
const header = document.querySelector('.header');
const isNewYearPageHeader = document.body.classList.contains('new-year-page');
const reduceHeaderAnimations = window.innerWidth <= 1024;

function updateHeader() {
    const currentScroll = window.pageYOffset;

    // На планшетах/небольших экранах упрощаем анимацию шапки для плавности
    if (reduceHeaderAnimations) {
        const scrollDelta = currentScroll - lastScroll;
        const shouldHide = currentScroll > 80 && scrollDelta > 2;
        const shouldShow = currentScroll <= 0 || scrollDelta < -2;

        if (shouldHide) {
            header.style.transform = 'translateY(-100%)';
            header.classList.add('header-hidden');
        } else if (shouldShow) {
            header.style.transform = 'translateY(0)';
            header.classList.remove('header-hidden');
        }

        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.12)';
        header.style.background = isNewYearPageHeader
            ? 'rgba(21, 31, 52, 0.97)'
            : 'rgba(255, 255, 255, 0.97)';
        lastScroll = currentScroll;
        ticking = false;
        return;
    }

    if (currentScroll <= 0) {
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        header.style.transform = 'translateY(0)';
        header.classList.remove('header-hidden');

        // На новогодней странице оставляем тёмный header, на остальных — белый
        header.style.background = isNewYearPageHeader
            ? 'rgba(21, 31, 52, 0.95)'
            : 'rgba(255, 255, 255, 0.95)';
        lastScroll = currentScroll;
        ticking = false;
        return;
    }

    // Добавляем плавное изменение фона при прокрутке
    const progress = Math.min(currentScroll / 200, 1);

    if (isNewYearPageHeader) {
        // Для новогодней страницы не высветляем шапку, чтобы меню оставалось читаемым
        header.style.background = 'rgba(21, 31, 52, 0.97)';
    } else {
        header.style.background = `rgba(255, 255, 255, ${0.95 + progress * 0.05})`;
    }

    if (currentScroll > lastScroll && currentScroll > 80) {
        // Scrolling down - скрываем header
        header.style.transform = 'translateY(-100%)';
        header.classList.add('header-hidden');
    } else {
        // Scrolling up - показываем header с увеличенной тенью
        header.style.transform = 'translateY(0)';
        header.classList.remove('header-hidden');
        header.style.boxShadow = `0 4px ${20 + progress * 15}px rgba(0, 0, 0, ${0.1 + progress * 0.1})`;
    }

    lastScroll = currentScroll;
    ticking = false;
}

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    // Добавляем небольшой эффект уменьшения padding при прокрутке
    if (currentScroll > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    // Используем requestAnimationFrame для оптимизации
    if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
    }
});

// ==================== SCROLL REVEAL ANIMATION ====================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all elements with fade-in class
document.querySelectorAll('.fade-in').forEach(element => {
    observer.observe(element);
});

// ==================== CHARACTER CARDS ANIMATION ====================
const characterCards = document.querySelectorAll('.character-card');

characterCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        // Add a subtle scale animation to the emoji
        const emoji = this.querySelector('.character-emoji');
        if (emoji) {
            emoji.style.transform = 'scale(1.2) rotate(10deg)';
        }
    });

    card.addEventListener('mouseleave', function() {
        const emoji = this.querySelector('.character-emoji');
        if (emoji) {
            emoji.style.transform = 'scale(1) rotate(0deg)';
        }
    });
});

// ==================== PROGRAM CARDS ANIMATION ====================
const programCards = document.querySelectorAll('.program-card');

programCards.forEach((card, index) => {
    card.addEventListener('mouseenter', function() {
        // Create a ripple effect
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });

    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});
