// ==================== UNIVERSAL KINETIC CAROUSEL ENGINE (TOUCH + MOUSE + INERTIA) ====================
function setupKineticCarousel(viewport, track, { baseSpeed = -0.75, uniqueCount = 10 } = {}) {
    if (!viewport || !track) return;

    let currentX = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let velocity = 0;
    let dragDistance = 0;
    let isHovered = false;
    let rafId = null;
    let isVisible = true;
    let isHorizontalGesture = null;
    let cycleWidth = 0;

    track._dragDistance = 0;
    track._isDragging = false;

    function updateCycleWidth() {
        if (track.children.length > uniqueCount && track.children[uniqueCount] && track.children[0]) {
            cycleWidth = track.children[uniqueCount].offsetLeft - track.children[0].offsetLeft;
        }
        if (!cycleWidth || cycleWidth < 100) {
            cycleWidth = (track.scrollWidth / (track.children.length / uniqueCount)) || 2000;
        }
    }

    // Measure initially and on resize
    updateCycleWidth();
    // Delay measurement slightly to ensure images/fonts have laid out
    requestAnimationFrame(updateCycleWidth);
    window.addEventListener('resize', updateCycleWidth, { passive: true });

    // IntersectionObserver: sleep animation when out of view
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isVisible = entry.isIntersecting;
                if (entry.isIntersecting && !rafId) {
                    rafId = requestAnimationFrame(tick);
                }
            });
        }, { threshold: 0.05 });
        observer.observe(viewport);
    }

    function wrapX(x) {
        if (!cycleWidth) updateCycleWidth();
        if (cycleWidth > 0) {
            while (x <= -cycleWidth) x += cycleWidth;
            while (x > 0) x -= cycleWidth;
        }
        return x;
    }

    function tick() {
        if (!isVisible || document.hidden) {
            rafId = requestAnimationFrame(tick);
            return;
        }

        if (!isDragging) {
            if (Math.abs(velocity) > 0.08) {
                currentX += velocity;
                velocity *= 0.94; // kinetic friction
            } else {
                velocity = 0;
                if (!isHovered) {
                    currentX += baseSpeed;
                }
            }
            currentX = wrapX(currentX);
            track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        }

        rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);

    // Hover detection (desktop mouse only)
    viewport.addEventListener('mouseenter', () => { isHovered = true; });
    viewport.addEventListener('mouseleave', () => { isHovered = false; });

    // Drag / Swipe handlers
    function handleStart(clientX, clientY) {
        isDragging = true;
        track._isDragging = true;
        dragDistance = 0;
        track._dragDistance = 0;
        startX = clientX;
        startY = clientY;
        lastX = clientX;
        velocity = 0;
        isHorizontalGesture = null;
        viewport.classList.add('is-dragging');
    }

    function handleMove(clientX, clientY, event) {
        if (!isDragging) return;

        const diffX = clientX - startX;
        const diffY = clientY - startY;

        if (isHorizontalGesture === null) {
            if (Math.abs(diffX) > 6 || Math.abs(diffY) > 6) {
                isHorizontalGesture = Math.abs(diffX) >= Math.abs(diffY);
                if (!isHorizontalGesture) {
                    isDragging = false;
                    track._isDragging = false;
                    viewport.classList.remove('is-dragging');
                    return;
                }
            } else {
                return;
            }
        }

        if (isHorizontalGesture) {
            if (event && event.cancelable) {
                event.preventDefault();
            }

            const stepDelta = clientX - lastX;
            dragDistance += Math.abs(stepDelta);
            track._dragDistance = dragDistance;

            lastX = clientX;
            velocity = stepDelta * 1.25;

            currentX = wrapX(currentX + stepDelta);
            track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        }
    }

    function handleEnd() {
        if (!isDragging) return;
        isDragging = false;
        track._isDragging = false;
        viewport.classList.remove('is-dragging');
        isHorizontalGesture = null;
    }

    // Touch events with passive: false for 100% reliability on Huawei / Android / iOS
    viewport.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        handleMove(e.touches[0].clientX, e.touches[0].clientY, e);
    }, { passive: false });

    viewport.addEventListener('touchend', handleEnd, { passive: true });
    viewport.addEventListener('touchcancel', handleEnd, { passive: true });

    // Mouse events for Desktop
    let isMouseDown = false;
    viewport.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isMouseDown = true;
        handleStart(e.clientX, e.clientY);
    });

    window.addEventListener('mousemove', (e) => {
        if (!isMouseDown) return;
        handleMove(e.clientX, e.clientY, e);
    });

    window.addEventListener('mouseup', () => {
        if (!isMouseDown) return;
        isMouseDown = false;
        handleEnd();
    });
}

// ==================== TEAM REVERSE CAROUSEL & VIDEO CIRCLES ====================
function initTeamCarousel() {
    const track = document.getElementById('team-carousel-track');
    const viewport = document.getElementById('team-carousel-viewport');
    if (!track || !viewport) return;

    // Clone cards once or twice to ensure a seamless infinite marquee
    const originalCards = Array.from(track.querySelectorAll('.team-member-card'));
    const uniqueCount = originalCards.length || 6;
    if (originalCards.length > 0 && track.children.length === originalCards.length) {
        originalCards.forEach(card => track.appendChild(card.cloneNode(true)));
        originalCards.forEach(card => track.appendChild(card.cloneNode(true)));
    }

    setupKineticCarousel(viewport, track, { baseSpeed: 0.75, uniqueCount: uniqueCount }); // reverse direction (right)
}

function initTelegramTeamCircles() {
    initTeamCarousel();

    const track = document.getElementById('team-carousel-track');
    const modal = document.getElementById('telegram-modal');
    if (!modal) return;

    const closeBtn = modal.querySelector('.telegram-modal-close');
    const backdrop = modal.querySelector('.telegram-modal-backdrop');
    
    const mName = modal.querySelector('.telegram-member-name');
    const mRole = modal.querySelector('.telegram-member-role');
    const mSuperpower = modal.querySelector('.telegram-member-superpower');
    const mRoles = modal.querySelector('.telegram-member-roles');
    const mQuote = modal.querySelector('.telegram-member-quote');
    const mProgress = modal.querySelector('.progress-ring-active');
    const mEmoji = modal.querySelector('.telegram-circle-inner-emoji');
    const mPhoto = modal.querySelector('#telegram-modal-photo') || modal.querySelector('.telegram-circle-inner-photo');
    const mVideo = modal.querySelector('#telegram-modal-video') || modal.querySelector('.telegram-circle-video');
    const mWaBtn = modal.querySelector('#telegram-modal-whatsapp') || modal.querySelector('.tg-cta-btn');
    
    let progressInterval = null;
    const ringMax = 289; // 2 * PI * r (r=46)

    function closeModal() {
        modal.classList.remove('active');
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
        if (mVideo) {
            mVideo.pause();
            mVideo.currentTime = 0;
            mVideo.src = '';
            mVideo.style.display = 'none';
        }
        if (mProgress) {
            mProgress.style.strokeDashoffset = ringMax;
        }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // Delegate click on track (works for original and cloned cards)
    const container = track || document;
    container.addEventListener('click', (e) => {
        const card = e.target.closest('.team-member-card');
        if (!card) return;

        const name = card.getAttribute('data-name') || card.querySelector('.member-name')?.textContent || 'Аниматор';
        const role = card.querySelector('.member-role')?.textContent || '';
        const superpower = card.getAttribute('data-superpower') || '';
        const roles = card.getAttribute('data-roles') || '';
        const quote = card.getAttribute('data-quote') || '';
        const videoSrc = card.getAttribute('data-video') || '';
        
        // Fill data
        if (mName) mName.textContent = name;
        if (mRole) mRole.textContent = role;
        if (mSuperpower) mSuperpower.textContent = superpower;
        if (mRoles) mRoles.textContent = roles;
        if (mQuote) mQuote.textContent = quote;
        
        // WhatsApp button prefill
        if (mWaBtn) {
            const encodedText = encodeURIComponent(`Здравствуйте! Хочу заказать праздник с аниматором (${name}).`);
            mWaBtn.href = `https://wa.me/79944336803?text=${encodedText}`;
        }

        const cardImg = card.querySelector('.avatar-photo');
        const cardEmoji = card.querySelector('.avatar-badge-emoji') || card.querySelector('.avatar-emoji');

        // Reset display
        if (mProgress) mProgress.style.strokeDashoffset = ringMax;
        if (progressInterval) clearInterval(progressInterval);

        // Check if there is a video source
        if (videoSrc && mVideo) {
            if (mPhoto) mPhoto.style.display = 'none';
            if (mEmoji) mEmoji.style.display = 'none';
            mVideo.style.display = 'block';
            mVideo.src = videoSrc;
            mVideo.play().catch(() => {});

            mVideo.ontimeupdate = () => {
                if (mVideo.duration) {
                    const progress = mVideo.currentTime / mVideo.duration;
                    const offset = ringMax - (progress * ringMax);
                    if (mProgress) mProgress.style.strokeDashoffset = offset;
                }
            };
        } else {
            // Photo story fallback with smooth progress ring animation
            if (mVideo) {
                mVideo.style.display = 'none';
                mVideo.pause();
                mVideo.src = '';
            }

            if (mPhoto && cardImg) {
                mPhoto.src = cardImg.src;
                mPhoto.alt = name;
                mPhoto.style.display = 'block';
                if (mEmoji) mEmoji.style.display = 'none';
            } else if (mEmoji && cardEmoji) {
                mEmoji.textContent = cardEmoji.textContent;
                mEmoji.style.display = 'block';
                if (mPhoto) mPhoto.style.display = 'none';
            }

            // Animated progress ring (8s story loop)
            let start = Date.now();
            const duration = 8000;
            progressInterval = setInterval(() => {
                const elapsed = Date.now() - start;
                const progress = Math.min(elapsed / duration, 1);
                const offset = ringMax - (progress * ringMax);
                if (mProgress) mProgress.style.strokeDashoffset = offset;

                if (progress >= 1) {
                    start = Date.now(); // Loop story progress
                }
            }, 50);
        }

        modal.classList.add('active');
    });
}

