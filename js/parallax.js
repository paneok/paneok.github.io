// ==========================================================================
// PARALLAX STARFIELD: 3D-ВЫЛЕТ ИЗ ЦЕНТРА + МЫШИНЫЙ И СКРОЛЛ-ПАРАЛЛАКС (HIGH-PERF 60FPS)
// ==========================================================================
(function () {
    'use strict';

    class ParallaxStarfieldEngine {
        constructor() {
            this.heroSection = document.querySelector('.hero');
            this.parallaxItems = Array.from(document.querySelectorAll('.parallax-item'));
            this.heroContent = document.querySelector('.hero-content');

            if (!this.heroSection || this.parallaxItems.length === 0) return;

            this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (this.prefersReducedMotion) return;

            this.isHeroVisible = true;
            this.mouseX = 0;
            this.mouseY = 0;
            this.currentMouseX = 0;
            this.currentMouseY = 0;
            this.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

            this.startTime = performance.now();
            this.lastTime = this.startTime;
            this._initialPhaseAssigned = false;
            this.rafId = null;

            // Cached dimensions to prevent layout thrashing
            this.heroWidth = window.innerWidth;
            this.heroHeight = window.innerHeight;
            this.heroLeft = 0;
            this.heroTop = 0;
            this.maxEdgeRadius = Math.hypot(this.heroWidth, this.heroHeight) * 0.85;

            // Cache character references with precomputed factors
            this.characters = [];
            this.updateCharacterRefs();

            this.init();
        }

        updateCharacterRefs() {
            const charElements = Array.from(document.querySelectorAll('.hero-character'));
            this.characters = charElements.map((char) => {
                const isTop = char.classList.contains('hero-character-top-left') || char.classList.contains('hero-character-top-right');
                return {
                    el: char,
                    factor: isTop ? 0.6 : 1.0
                };
            });
        }

        updateDimensions() {
            if (!this.heroSection) return;
            const rect = this.heroSection.getBoundingClientRect();
            this.heroWidth = rect.width || window.innerWidth;
            this.heroHeight = rect.height || window.innerHeight;
            this.heroLeft = rect.left;
            this.heroTop = rect.top;
            this.maxEdgeRadius = Math.hypot(this.heroWidth, this.heroHeight) * 0.85;
            this.updateCharacterRefs();
        }

        init() {
            this.updateDimensions();
            window.addEventListener('resize', () => this.updateDimensions(), { passive: true });
            window.addEventListener('scroll', () => {
                this.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
            }, { passive: true });

            // IntersectionObserver: пауза вне экрана для нулевой нагрузки на слабых устройствах
            if ('IntersectionObserver' in window && this.heroSection) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        this.isHeroVisible = entry.isIntersecting;
                        if (entry.isIntersecting) {
                            this.updateDimensions();
                            this.lastTime = performance.now();
                            if (!this.rafId) {
                                this.rafId = requestAnimationFrame((now) => this.animate(now));
                            }
                        } else {
                            if (this.rafId) {
                                cancelAnimationFrame(this.rafId);
                                this.rafId = null;
                            }
                        }
                    });
                }, { threshold: 0.02 });
                observer.observe(this.heroSection);
            }

            // Центрируем все элементы перед запуском
            this.setupStarfield();

            // Мышиный параллакс
            this.heroSection.addEventListener('mousemove', (e) => this.onMouseMove(e), { passive: true });
            this.heroSection.addEventListener('mouseenter', () => { this.updateDimensions(); }, { passive: true });
            this.heroSection.addEventListener('mouseleave', () => {
                this.mouseX = 0;
                this.mouseY = 0;
            }, { passive: true });

            // Запуск цикла анимации
            this.lastTime = performance.now();
            this.rafId = requestAnimationFrame((now) => this.animate(now));
        }

        onMouseMove(e) {
            const relX = (e.clientX - (this.heroLeft || 0)) / (this.heroWidth || window.innerWidth);
            const relY = (e.clientY - (this.heroTop || 0)) / (this.heroHeight || window.innerHeight);
            this.mouseX = (relX - 0.5) * 2;
            this.mouseY = (relY - 0.5) * 2;
        }

        setupStarfield() {
            this.parallaxItems.forEach((item) => {
                item.style.setProperty('left', '50%', 'important');
                item.style.setProperty('top', '50%', 'important');
                item.style.transformOrigin = 'center center';
                item.style.transform = 'translate3d(-50%, -50%, 0) scale(0.2)';
                item.style.transition = 'none';
                item.style.animation = 'none';
                item.style.opacity = '0';
                item._star = null;
            });
        }

        resetItem(item, randomPhase = false) {
            const maxEdgeRadius = this.maxEdgeRadius || 800;

            // Вылет строго из центра
            const startRadius = Math.random() * 15;
            const endRadius = maxEdgeRadius * (0.75 + Math.random() * 0.35);

            // Радиальный угол вылета (во все стороны 360°)
            const angle = Math.random() * Math.PI * 2;

            // Время полета от центра до края
            const minTime = 3.2;
            const maxTime = 6.2;
            const duration = minTime + Math.random() * (maxTime - minTime);

            // Масштаб: крошечный в центре, крупный на вылете
            const startScale = 0.16 + Math.random() * 0.12; // ~0.16–0.28
            const endScale = 1.8 + Math.random() * 0.8;     // ~1.8–2.6
            const spinSpeed = (Math.random() - 0.5) * 120;   // Вращение в градусах за полет

            const initialT = randomPhase ? Math.random() : 0;

            item._star = {
                angle,
                elapsed: initialT * duration,
                duration,
                startRadius,
                endRadius,
                startScale,
                endScale,
                spinSpeed
            };

            const eased = initialT * initialT * (3 - 2 * initialT);
            const radius = startRadius + (endRadius - startRadius) * eased;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const scale = startScale + (endScale - startScale) * eased;
            const rot = spinSpeed * initialT;

            let opacity;
            if (initialT < 0.1) {
                opacity = initialT / 0.1;
            } else if (initialT > 0.8) {
                opacity = 1 - (initialT - 0.8) / 0.2;
            } else {
                opacity = 1;
            }

            item.style.opacity = opacity.toFixed(2);
            item.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;
        }

        animate(now) {
            if (!this.isHeroVisible || document.hidden) {
                this.rafId = requestAnimationFrame((t) => this.animate(t));
                return;
            }

            const dt = Math.min((now - this.lastTime) / 1000, 0.05) || 0.016;
            this.lastTime = now;

            // На первом кадре распределяем всем иконкам случайную фазу по траектории
            if (!this._initialPhaseAssigned) {
                this.parallaxItems.forEach((item) => {
                    this.resetItem(item, true);
                });
                this._initialPhaseAssigned = true;
                if (this.heroSection) {
                    this.heroSection.classList.add('parallax-ready');
                }
            }

            // Плавная интерполяция мыши (LERP)
            this.currentMouseX += (this.mouseX - this.currentMouseX) * 0.08;
            this.currentMouseY += (this.mouseY - this.currentMouseY) * 0.08;

            // 1. Полет фигурок из центра
            for (let i = 0; i < this.parallaxItems.length; i++) {
                const item = this.parallaxItems[i];
                if (!item._star) {
                    this.resetItem(item, false);
                }

                const p = item._star;
                p.elapsed += dt;

                const t = Math.min(p.elapsed / p.duration, 1);
                // Smoothstep ускорение к краям
                const eased = t * t * (3 - 2 * t);

                const radius = p.startRadius + (p.endRadius - p.startRadius) * eased;

                // Добавляем влияние мыши для интерактивного параллакса
                const mouseOffsetX = this.currentMouseX * 35 * t;
                const mouseOffsetY = this.currentMouseY * 35 * t;

                const x = Math.cos(p.angle) * radius + mouseOffsetX;
                const y = Math.sin(p.angle) * radius + mouseOffsetY;
                const scale = p.startScale + (p.endScale - p.startScale) * eased;
                const rot = p.spinSpeed * t;

                // Плавное появление в центре и исчезновение у краев
                let opacity;
                if (t < 0.1) {
                    opacity = t / 0.1;
                } else if (t > 0.8) {
                    opacity = Math.max(0, 1 - (t - 0.8) / 0.2);
                } else {
                    opacity = 1;
                }

                item.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;
                item.style.opacity = opacity.toFixed(2);

                // Когда фигурка улетела за экран — перезапускаем из центра
                if (t >= 1) {
                    this.resetItem(item, false);
                }
            }

            // 2. Параллакс для 6 персонажей по углам (кэшированные коэффициенты)
            if (this.characters.length > 0) {
                const charX = this.currentMouseX * 16;
                const charY = this.currentMouseY * 10;

                for (let j = 0; j < this.characters.length; j++) {
                    const charObj = this.characters[j];
                    const factor = charObj.factor;
                    charObj.el.style.transform = `translate3d(${(charX * factor).toFixed(1)}px, ${(charY * factor).toFixed(1)}px, 0)`;
                }
            }

            // 3. Мягкий контр-сдвиг центрального контента только для десктопа (на мобильных и планшетах скролл естественный)
            if (this.heroContent) {
                if (this.heroWidth <= 1024) {
                    // На смартфонах и планшетах контент жестко зафиксирован и на 100% видим без ухода в прозрачность
                    this.heroContent.style.transform = 'none';
                    this.heroContent.style.opacity = '1';
                } else {
                    const scrollY = this.scrollY;
                    const scrollOffsetY = scrollY < 900 ? (scrollY * 0.2) : 0;
                    const scrollOpacity = scrollY < 900 ? Math.max(0, 1 - (scrollY / 850)) : 0;

                    const contentX = (-this.currentMouseX * 8).toFixed(1);
                    const contentY = ((-this.currentMouseY * 6) + scrollOffsetY).toFixed(1);
                    
                    this.heroContent.style.transform = `translate3d(${contentX}px, ${contentY}px, 0)`;
                    this.heroContent.style.opacity = scrollOpacity.toFixed(2);
                }
            }

            this.rafId = requestAnimationFrame((t) => this.animate(t));
        }
    }

    if ('requestIdleCallback' in window) {
        window.addEventListener('load', () => {
            requestIdleCallback(() => new ParallaxStarfieldEngine(), { timeout: 1200 });
        });
    } else {
        window.addEventListener('load', () => {
            setTimeout(() => new ParallaxStarfieldEngine(), 300);
        });
    }
})();
