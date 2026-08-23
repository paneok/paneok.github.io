// Lightweight gallery: native scrolling on the page and a simple lightbox.
// The previous marquee duplicated cards and kept a requestAnimationFrame loop
// running continuously, which was costly on desktop and unreliable on phones.
function initHolidayGallery() {
    const track = document.getElementById('holiday-carousel-track');
    const viewport = document.getElementById('holiday-carousel-viewport');
    const lightbox = document.getElementById('lightbox-modal');
    if (!track || !viewport || !lightbox) return;

    const photosSource = activeHolidayPhotos.length ? activeHolidayPhotos : HOLIDAY_PHOTOS;
    const photos = photosSource.slice(0, 10);
    const captions = photos.map((_, index) => RANDOM_CAPTIONS[index % RANDOM_CAPTIONS.length]);
    const image = lightbox.querySelector('.lightbox-image');
    const caption = lightbox.querySelector('.lightbox-caption');
    const closeButton = lightbox.querySelector('.lightbox-close-btn');
    const previousButton = lightbox.querySelector('.lightbox-prev-btn');
    const nextButton = lightbox.querySelector('.lightbox-next-btn');
    const backdrop = lightbox.querySelector('.lightbox-backdrop');
    let currentIndex = 0;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let lastLightboxSwipeAt = 0;

    track.replaceChildren();
    track.style.transform = '';
    track.style.transition = '';

    // 3 identical sets ensures seamless infinite loop with exact DOM cycle wrap
    [...photos, ...photos, ...photos].forEach((photo, cardPosition) => {
        const index = cardPosition % photos.length;
        const card = document.createElement('div');
        card.className = 'polaroid-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.dataset.cardIndex = String(index);
        card.setAttribute('aria-label', `Открыть фото: ${captions[index]}`);
        card.innerHTML = `
            <div class="polaroid-card-img-wrapper">
                <img class="polaroid-card-img" src="images/fotoprazdnik/${photo}" alt="${captions[index]}" loading="lazy" decoding="async">
            </div>
            <p class="polaroid-card-caption font-handwritten">${captions[index]}</p>
        `;

        card.addEventListener('click', () => {
            if (track._isDragging || (track._dragDistance && track._dragDistance > 8)) return;
            openLightbox(index);
        });
        track.append(card);
    });

    setupKineticCarousel(viewport, track, { baseSpeed: -0.75, uniqueCount: photos.length }); // scroll left

    function renderLightbox() {
        image.src = `images/fotoprazdnik/${photos[currentIndex]}`;
        image.alt = captions[currentIndex];
        caption.textContent = captions[currentIndex];
    }

    function openLightbox(index) {
        currentIndex = index;
        renderLightbox();
        lightbox.removeAttribute('inert');
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        closeButton?.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        lightbox.setAttribute('inert', '');
    }

    function navigateLightbox(direction) {
        currentIndex = (currentIndex + direction + photos.length) % photos.length;
        renderLightbox();
    }

    closeButton?.addEventListener('click', closeLightbox);
    backdrop?.addEventListener('click', closeLightbox);
    previousButton?.addEventListener('click', (event) => {
        event.stopPropagation();
        navigateLightbox(-1);
    });
    nextButton?.addEventListener('click', (event) => {
        event.stopPropagation();
        navigateLightbox(1);
    });

    function handleLightboxSwipe(endX, endY) {
        if (!lightbox.classList.contains('active')) return;
        const deltaX = endX - pointerStartX;
        const deltaY = endY - pointerStartY;
        if (Math.abs(deltaX) <= 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
        if (Date.now() - lastLightboxSwipeAt < 300) return;

        lastLightboxSwipeAt = Date.now();
        navigateLightbox(deltaX < 0 ? 1 : -1);
    }

    // Pointer Events cover most touchscreens and mouse/trackpad testing.
    lightbox.addEventListener('pointerdown', (event) => {
        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
    });
    lightbox.addEventListener('pointerup', (event) => {
        if (event.target.closest('.lightbox-nav-btn, .lightbox-close-btn')) return;
        handleLightboxSwipe(event.clientX, event.clientY);
    });

    // Fallback for mobile browsers that do not deliver reliable pointerup
    // events from an image inside a fixed modal.
    lightbox.addEventListener('touchstart', (event) => {
        const touch = event.touches[0];
        pointerStartX = touch.clientX;
        pointerStartY = touch.clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', (event) => {
        const touch = event.changedTouches[0];
        handleLightboxSwipe(touch.clientX, touch.clientY);
    }, { passive: true });

    document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('active')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') navigateLightbox(-1);
        if (event.key === 'ArrowRight') navigateLightbox(1);
    });
}
