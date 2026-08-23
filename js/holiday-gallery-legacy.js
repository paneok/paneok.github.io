async function initHolidayGalleryLegacy() {
    const track = document.getElementById('holiday-carousel-track');
    const viewport = document.getElementById('holiday-carousel-viewport');
    
    // Lightbox elements
    const lightbox = document.getElementById('lightbox-modal');
    let lightboxContent = null;
    let lightboxImg = null;
    let lightboxCaption = null;
    let lightboxClose = null;
    let lightboxPrev = null;
    let lightboxNext = null;
    let lightboxBackdrop = null;
    
    if (lightbox) {
        lightboxContent = lightbox.querySelector('.lightbox-content');
        if (lightboxContent) lightboxContent.style.display = 'none'; // Hide the static placeholder card
        lightboxImg = lightbox.querySelector('.lightbox-image');
        lightboxCaption = lightbox.querySelector('.lightbox-caption');
        lightboxClose = lightbox.querySelector('.lightbox-close-btn');
        lightboxPrev = lightbox.querySelector('.lightbox-prev-btn');
        lightboxNext = lightbox.querySelector('.lightbox-next-btn');
        lightboxBackdrop = lightbox.querySelector('.lightbox-backdrop');
    }
    
    if (!track || !viewport) return;
    
    const visiblePhotosCount = 10; // Number of unique photos to show in row
    let realPhotos = [];
    let realCaptions = [];
    let trackPhotos = [];
    let trackCaptions = [];
    
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let velocity = 0;
    let lastX = 0;
    let hasMoved = false; // Used for inertia/scroll tracking
    let animationFrameId = null;
    
    // JS-based autoscroll variables
    let marqueeX = 0;
    let isMarqueeRunning = true;
    
    // Select unique random photos
    function selectRandomPhotos() {
        const photosSource = activeHolidayPhotos.length > 0 ? activeHolidayPhotos : HOLIDAY_PHOTOS;
        const shuffled = [...photosSource].sort(() => Math.random() - 0.5);
        realPhotos = shuffled.slice(0, Math.min(visiblePhotosCount, photosSource.length));
        realCaptions = realPhotos.map(() => RANDOM_CAPTIONS[Math.floor(Math.random() * RANDOM_CAPTIONS.length)]);
        
        // Double them for endless marquee loop
        trackPhotos = [...realPhotos, ...realPhotos];
        trackCaptions = [...realCaptions, ...realCaptions];
    }
    
    // Build DOM structure
    function buildCarouselDOM() {
        track.innerHTML = '';
        
        for (let i = 0; i < trackPhotos.length; i++) {
            const cardIndex = i % realPhotos.length;
            const card = document.createElement('div');
            card.className = 'polaroid-card';
            card.setAttribute('data-card-index', cardIndex);
            
            card.innerHTML = `
                <div class="polaroid-card-img-wrapper">
                    <img class="polaroid-card-img" src="images/fotoprazdnik/${trackPhotos[i]}" alt="${trackCaptions[i]}" loading="lazy">
                </div>
                <p class="polaroid-card-caption font-handwritten">${trackCaptions[i]}</p>
            `;
            
            // Reliable click detection: compare pointer position between down and up
            // Works regardless of pointer capture on track or CSS transforms
            let cardPointerDownX = 0;
            let cardPointerDownY = 0;

            card.addEventListener('pointerdown', (e) => {
                cardPointerDownX = e.clientX;
                cardPointerDownY = e.clientY;
            });

            card.addEventListener('click', (e) => {
                const dx = Math.abs(e.clientX - cardPointerDownX);
                // Only open if it was a true click (not a drag — dx > 10px)
                if (dx > 10 || isTransitioning) return;
                openLightbox(cardIndex, card);
            });
            
            track.appendChild(card);
        }
    }
    
    // JS high-performance marquee autoscroll loop
    function animateMarquee() {
        if (!isMarqueeRunning || isDragging || (lightbox && lightbox.classList.contains('active'))) {
            return;
        }
        
        marqueeX -= 0.8; // Beautiful premium smooth speed
        
        const trackHalfWidth = track.offsetWidth / 2;
        if (marqueeX < -trackHalfWidth) {
            marqueeX += trackHalfWidth;
        } else if (marqueeX > 0) {
            marqueeX -= trackHalfWidth;
        }
        
        track.style.transform = `translate3d(${marqueeX}px, 0px, 0px)`;
        
        animationFrameId = requestAnimationFrame(animateMarquee);
    }
    
    // Setup pointer kinetic drag and inertia
    function setupKineticDrag() {
        // pointerdown on track
        track.addEventListener('pointerdown', (e) => {
            if (isTransitioning) return;
            if (lightbox && lightbox.classList.contains('active')) return;
            
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            lastX = e.clientX;
            hasMoved = false;
            
            // Show grab cursor while dragging
            viewport.classList.add('is-dragging');
            
            isMarqueeRunning = false; // Pause JS autoscrolling
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
            
            // NOTE: setPointerCapture removed — it prevented click events on child cards from firing
        });
        
        // pointermove on window (global tracking)
        window.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            
            const diffX = Math.abs(e.clientX - startX);
            const diffY = Math.abs(e.clientY - startY);
            
            if (diffX > 12 || diffY > 12) {
                hasMoved = true;
            }
            
            const x = e.clientX;
            const walk = x - lastX;
            lastX = x;
            
            velocity = walk * 1.5;
            
            let newX = marqueeX + walk;
            
            // Endless seamless horizontal wrapping
            const trackHalfWidth = track.offsetWidth / 2;
            if (newX < -trackHalfWidth) {
                newX += trackHalfWidth;
            } else if (newX > 0) {
                newX -= trackHalfWidth;
            }
            
            marqueeX = newX;
            track.style.transform = `translate3d(${newX}px, 0px, 0px)`;
        });
        
        // pointerup on window (global tracking)
        window.addEventListener('pointerup', () => {
            if (!isDragging) return;
            isDragging = false;
            viewport.classList.remove('is-dragging');
            
            function inertia() {
                if (lightbox && lightbox.classList.contains('active')) {
                    isMarqueeRunning = false;
                    return;
                }
                
                if (Math.abs(velocity) < 0.1) {
                    if (!lightbox || !lightbox.classList.contains('active')) {
                        isMarqueeRunning = true; // Resume JS autoscrolling
                        animateMarquee();
                    }
                    track.style.transform = `translate3d(${marqueeX}px, 0px, 0px)`;
                    return;
                }
                
                let newX = marqueeX + velocity;
                velocity *= 0.95; // Kinetic Friction
                
                const trackHalfWidth = track.offsetWidth / 2;
                if (newX < -trackHalfWidth) {
                    newX += trackHalfWidth;
                } else if (newX > 0) {
                    newX -= trackHalfWidth;
                }
                
                marqueeX = newX;
                track.style.transform = `translate3d(${newX}px, 0px, 0px)`;
                animationFrameId = requestAnimationFrame(inertia);
            }
            
            animationFrameId = requestAnimationFrame(inertia);
        });
        
        // Handle cancel
        window.addEventListener('pointercancel', () => {
            if (isDragging) {
                isDragging = false;
                viewport.classList.remove('is-dragging');
                isMarqueeRunning = true;
                animateMarquee();
            }
        });
    }
    
    // ==================== PREMIUM LIGHTBOX MODAL ====================
    let lightboxIndex = 0;
    let originalClickedCard = null; // Store reference to restore opacity on close
    let originalTransform = '';     // Store reference to restore rotation on close
    let isTransitioning = false;     // Prevent spam during transitions
    let activeLightboxCard = null;  // Reference to the physical fixed clone on screen
    let originalTrackTransform = ''; // Store the starting track transform matrix to prevent snapping on close
    
    function openLightbox(index, clickedCard) {
        if (!clickedCard || isTransitioning) return;
        isTransitioning = true;
        
        // 1. Pause autoscrolling immediately
        isMarqueeRunning = false;
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        
        lightboxIndex = index;
        originalClickedCard = clickedCard;
        
        // Save the starting track transform matrix using our JS marqueeX coordinate
        originalTrackTransform = `translate3d(${marqueeX}px, 0px, 0px)`;
        
        // 2. Get original card position on screen
        const rect = clickedCard.getBoundingClientRect();
        
        // 3. Create transition clone
        const clone = clickedCard.cloneNode(true);
        clone.classList.add('polaroid-card-transitioning');
        
        // Apply starting position inline styles (fixed relative to screen)
        clone.style.position = 'fixed';
        clone.style.top = rect.top + 'px';
        clone.style.left = rect.left + 'px';
        clone.style.width = rect.width + 'px';
        clone.style.height = rect.height + 'px';
        clone.style.margin = '0';
        clone.style.zIndex = '20005'; // Perfectly between modal (20000) and buttons (20010, 20020)
        
        // Keep current rotation transform
        const computedStyle = window.getComputedStyle(clickedCard);
        originalTransform = computedStyle.transform;
        clone.style.transform = originalTransform;
        clone.style.transition = 'none'; // Initially no transitions
        clone.style.pointerEvents = 'none'; // Ignore clicks during flight
        
        // 4. Hide original card in track (physically gone!)
        clickedCard.style.opacity = '0';
        
        // 5. Append clone directly to body (solid visible flight)
        document.body.appendChild(clone);
        activeLightboxCard = clone;
        
        // 6. Force a reflow
        clone.offsetHeight;
        
        // 7. Target size: 2/3 of viewport height, image fills card
        const targetHeight = window.innerHeight * 0.67;
        const cardAspectRatio = rect.width / rect.height;
        let targetWidth = targetHeight * cardAspectRatio;
        
        // Cap width to viewport
        const maxWidth = window.innerWidth <= 480 ? window.innerWidth * 0.92
                       : window.innerWidth <= 768 ? window.innerWidth * 0.88
                       : window.innerWidth * 0.7;
        if (targetWidth > maxWidth) targetWidth = maxWidth;
        
        const targetTop = (window.innerHeight - targetHeight) / 2;
        const targetLeft = (window.innerWidth - targetWidth) / 2;
        
        // Force image wrapper to fill all available space (no white gap)
        const imgWrapper = clone.querySelector('.polaroid-card-img-wrapper');
        if (imgWrapper) {
            imgWrapper.style.flex = '1';
            imgWrapper.style.height = '0';
            imgWrapper.style.minHeight = '0';
            imgWrapper.style.width = '100%';
        }
        
        // 8. Start backdrop fade in
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        // 9. Animate the clone to center
        clone.style.transition = 'all 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)';
        clone.style.top = targetTop + 'px';
        clone.style.left = targetLeft + 'px';
        clone.style.width = targetWidth + 'px';
        clone.style.height = targetHeight + 'px';
        clone.style.transform = 'rotate(0deg)';
        clone.classList.add('fullscreen-zoom-active');
        
        // 10. Once flight finishes, unlock transitioning — clone stays pointer-events:none
        //     so taps on the card pass through to the lightbox backdrop swipe handler
        setTimeout(() => {
            try {
                // Keep pointerEvents: none — interaction handled by lightbox swipe handler
            } catch (err) {
                console.error("Error during open transition cleanup:", err);
            } finally {
                isTransitioning = false;
            }
        }, 650);
    }
    
    // Find matching card on track that is closest to center of viewport
    function findActiveCardOnTrack(index) {
        const cards = track.querySelectorAll('.polaroid-card');
        let bestCard = null;
        let minDistance = Infinity;
        const viewportCenter = window.innerWidth / 2;
        
        cards.forEach(card => {
            if (parseInt(card.getAttribute('data-card-index')) === index) {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const distance = Math.abs(cardCenter - viewportCenter);
                if (distance < minDistance) {
                    minDistance = distance;
                    bestCard = card;
                }
            }
        });
        
        return bestCard || originalClickedCard;
    }
    
    function closeLightbox() {
        if (!lightbox || !activeLightboxCard || isTransitioning) return;
        isTransitioning = true;
        
        // 1. Find the current active card on the track to fly back to
        const activeCard = findActiveCardOnTrack(lightboxIndex);
        if (!activeCard) {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            
            try {
                if (activeLightboxCard && activeLightboxCard.parentNode) {
                    activeLightboxCard.parentNode.removeChild(activeLightboxCard);
                }
            } catch (err) {
                console.error("Error removing clone:", err);
            } finally {
                activeLightboxCard = null;
                track.style.transition = '';
                track.style.transform = `translate3d(${marqueeX}px, 0px, 0px)`;
                
                isMarqueeRunning = true;
                animateMarquee();
                isTransitioning = false;
            }
            return;
        }
        
        // Restore opacity of any previously hidden original card
        if (originalClickedCard && originalClickedCard !== activeCard) {
            originalClickedCard.style.opacity = '1';
        }
        
        // Hide the target track card — the clone will fly INTO its place
        activeCard.style.opacity = '0';
        
        // 2. Get the card's CURRENT position on the track (no track scrolling back!)
        const startRect = activeCard.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(activeCard);
        const targetTransform = computedStyle.transform !== 'none' ? computedStyle.transform : originalTransform;
        
        // 3. Prepare clone for flight
        activeLightboxCard.style.pointerEvents = 'none';
        
        // Fade out backdrop — track stays where it is
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // 4. Fly clone from center to its current track slot (no track animation)
        activeLightboxCard.style.transition = 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
        activeLightboxCard.style.top = startRect.top + 'px';
        activeLightboxCard.style.left = startRect.left + 'px';
        activeLightboxCard.style.width = startRect.width + 'px';
        activeLightboxCard.style.height = startRect.height + 'px';
        activeLightboxCard.style.transform = targetTransform;
        activeLightboxCard.classList.remove('fullscreen-zoom-active');
        
        // 5. Clean up, reveal card, resume carousel
        setTimeout(() => {
            try {
                if (activeLightboxCard && activeLightboxCard.parentNode) {
                    activeLightboxCard.parentNode.removeChild(activeLightboxCard);
                }
                activeLightboxCard = null;
                
                if (activeCard) {
                    activeCard.style.opacity = '1';
                }
                
                isMarqueeRunning = true;
                animateMarquee();
            } catch (err) {
                console.error("Error in close transition timeout cleanup:", err);
            } finally {
                isTransitioning = false;
            }
        }, 500);
    }
    
    // Choreographed double-flight navigation: slides the track and flies the cards
    function navigateLightbox(direction) {
        if (isTransitioning || !activeLightboxCard || !realPhotos.length) return;
        isTransitioning = true;
        
        // 1. Calculate the target index
        let nextIndex = 0;
        if (direction === 'next') {
            nextIndex = (lightboxIndex + 1) % realPhotos.length;
        } else {
            nextIndex = (lightboxIndex - 1 + realPhotos.length) % realPhotos.length;
        }
        
        // 2. Find the current card on the track and the next card on the track
        const currentTrackCard = findActiveCardOnTrack(lightboxIndex);
        const nextTrackCard = findActiveCardOnTrack(nextIndex);
        
        if (!currentTrackCard || !nextTrackCard) {
            isTransitioning = false;
            return;
        }
        
        // 3. Capture CURRENT position of next card BEFORE any track movement
        const startRectB = nextTrackCard.getBoundingClientRect();
        
        // 4. Shift track so the target card lands in viewport CENTER
        const nextCardCenter = startRectB.left + startRectB.width / 2;
        const viewportCenter = window.innerWidth / 2;
        const shiftNeeded = viewportCenter - nextCardCenter;
        let newX = marqueeX + shiftNeeded;
        
        // Handle endless loop wrapping smoothly
        const trackHalfWidth = track.offsetWidth / 2;
        if (newX < -trackHalfWidth) {
            track.style.transition = 'none';
            const jumpedX = marqueeX + trackHalfWidth;
            track.style.transform = `translate3d(${jumpedX}px, 0px, 0px)`;
            track.offsetHeight;
            newX = jumpedX + shiftNeeded;
        } else if (newX > 0) {
            track.style.transition = 'none';
            const jumpedX = marqueeX - trackHalfWidth;
            track.style.transform = `translate3d(${jumpedX}px, 0px, 0px)`;
            track.offsetHeight;
            newX = jumpedX + shiftNeeded;
        }
        
        marqueeX = newX;
        
        // --- FLIGHT A: Current card A flies BACK to the track (at the position it was before shift) ---
        const startRectA = currentTrackCard.getBoundingClientRect();
        const cardToFlyBack = activeLightboxCard;
        cardToFlyBack.style.pointerEvents = 'none';
        
        const computedStyleA = window.getComputedStyle(currentTrackCard);
        const targetTransformA = computedStyleA.transform !== 'none' ? computedStyleA.transform : originalTransform;
        
        cardToFlyBack.style.transition = 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
        cardToFlyBack.style.top = startRectA.top + 'px';
        // Fly back to where the card will be after the track shift
        cardToFlyBack.style.left = (startRectA.left + shiftNeeded) + 'px';
        cardToFlyBack.style.width = startRectA.width + 'px';
        cardToFlyBack.style.height = startRectA.height + 'px';
        cardToFlyBack.style.transform = targetTransformA;
        cardToFlyBack.classList.remove('fullscreen-zoom-active');
        
        setTimeout(() => {
            try {
                if (cardToFlyBack && cardToFlyBack.parentNode) {
                    cardToFlyBack.parentNode.removeChild(cardToFlyBack);
                }
                currentTrackCard.style.opacity = '1';
            } catch (err) {
                console.error("Error cleaning up Flight A:", err);
            }
        }, 500);
        
        // --- TRANSITION THE TRACK to center next card ---
        track.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
        track.style.transform = `translate3d(${newX}px, 0px, 0px)`;
        
        // --- FLIGHT B: Next card B flies OUT from its PRE-SHIFT position to center ---
        
        // Create new transition clone for the next card B
        const cloneB = nextTrackCard.cloneNode(true);
        cloneB.classList.add('polaroid-card-transitioning');
        
        // Position clone B at its starting coordinates on the track (pre-shifted)
        cloneB.style.position = 'fixed';
        cloneB.style.top = startRectB.top + 'px';
        cloneB.style.left = startRectB.left + 'px';
        cloneB.style.width = startRectB.width + 'px';
        cloneB.style.height = startRectB.height + 'px';
        cloneB.style.margin = '0';
        cloneB.style.zIndex = '20005';
        
        const computedStyleB = window.getComputedStyle(nextTrackCard);
        cloneB.style.transform = computedStyleB.transform !== 'none' ? computedStyleB.transform : originalTransform;
        cloneB.style.transition = 'none';
        cloneB.style.pointerEvents = 'none';
        
        // Hide original card B on the track
        nextTrackCard.style.opacity = '0';
        
        // Append clone B to body and update state references
        document.body.appendChild(cloneB);
        activeLightboxCard = cloneB;
        lightboxIndex = nextIndex;
        originalClickedCard = nextTrackCard; // Update reference for exit flight
        
        // Force reflow
        cloneB.offsetHeight;
        
        // Calculate centered dimensions: 2/3 of viewport height, image fills card
        const targetHeight = window.innerHeight * 0.67;
        const cardAspectRatio = startRectB.width / startRectB.height;
        let targetWidth = targetHeight * cardAspectRatio;
        const maxWidth = window.innerWidth <= 480 ? window.innerWidth * 0.92
                       : window.innerWidth <= 768 ? window.innerWidth * 0.88
                       : window.innerWidth * 0.7;
        if (targetWidth > maxWidth) targetWidth = maxWidth;
        const targetTop = (window.innerHeight - targetHeight) / 2;
        const targetLeft = (window.innerWidth - targetWidth) / 2;
        
        // Force image wrapper to fill all available space
        const imgWrapperB = cloneB.querySelector('.polaroid-card-img-wrapper');
        if (imgWrapperB) {
            imgWrapperB.style.flex = '1';
            imgWrapperB.style.height = '0';
            imgWrapperB.style.minHeight = '0';
            imgWrapperB.style.width = '100%';
        }
        
        // Animate clone B to center
        cloneB.style.transition = 'all 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)';
        cloneB.style.top = targetTop + 'px';
        cloneB.style.left = targetLeft + 'px';
        cloneB.style.width = targetWidth + 'px';
        cloneB.style.height = targetHeight + 'px';
        cloneB.style.transform = 'rotate(0deg)';
        cloneB.classList.add('fullscreen-zoom-active');
        
        // Make the new active card interactive after landing
        setTimeout(() => {
            try {
                // Keep pointerEvents: none — interaction via lightbox swipe handler
            } catch (err) {
                console.error("Error during Flight B landing cleanup:", err);
            } finally {
                isTransitioning = false;
            }
        }, 650);
    }
    
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    // Backdrop click removed — unified swipe/tap handler below handles close
    
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox('prev'); });
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox('next'); });
    }
    
    // Swipe / tap gesture handler on lightbox — covers both touch (mobile) and mouse (desktop)
    if (lightbox) {
        let lbStartX = 0;
        let lbStartY = 0;
        
        // Shared logic: decide what to do based on swipe distance
        function handleLightboxGestureEnd(endX, endY, targetEl) {
            if (!lightbox.classList.contains('active') || isTransitioning) return;
            
            const dx = endX - lbStartX;
            const dy = endY - lbStartY;
            const absDx = Math.abs(dx);
            const absDy = Math.abs(dy);
            
            if (absDx > 50 && absDx > absDy * 1.5) {
                // Horizontal swipe → navigate (ignore if tap was on close btn)
                if (targetEl && targetEl.closest && targetEl.closest('.lightbox-close-btn')) return;
                navigateLightbox(dx > 0 ? 'prev' : 'next');
            } else if (absDx < 15 && absDy < 15) {
                // Short tap → close (but not when tapping nav/close buttons — they handle themselves)
                if (targetEl && targetEl.closest && targetEl.closest('.lightbox-close-btn, .lightbox-nav-btn')) return;
                closeLightbox();
            }
        }
        
        // ── TOUCH EVENTS (mobile) ──────────────────────────────────────────
        // touchend always fires on the same target as touchstart — reliable for gesture tracking.
        // pointer-events:none on the clone makes touches pass through to the lightbox element.
        lightbox.addEventListener('touchstart', (e) => {
            lbStartX = e.touches[0].clientX;
            lbStartY = e.touches[0].clientY;
        }, { passive: true });
        
        lightbox.addEventListener('touchend', (e) => {
            const t = e.changedTouches[0];
            handleLightboxGestureEnd(t.clientX, t.clientY, e.target);
        }, { passive: true });
        
        // ── POINTER EVENTS (desktop mouse only, avoid double-firing on touch) ──
        lightbox.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch') return; // handled by touch events above
            lbStartX = e.clientX;
            lbStartY = e.clientY;
        });
        
        lightbox.addEventListener('pointerup', (e) => {
            if (e.pointerType === 'touch') return; // handled by touch events above
            handleLightboxGestureEnd(e.clientX, e.clientY, e.target);
        });
    }

    // Initial build with pre-compiled photos (instant rendering, non-blocking)
    selectRandomPhotos();
    buildCarouselDOM();
    setupKineticDrag();
    animateMarquee();
    
    // Fetch dynamic photos in the background (non-blocking)
    try {
        await fetchDynamicPhotos();
        if (!isDragging && (!lightbox || !lightbox.classList.contains('active'))) {
            // Stop the current loop before rebuilding DOM
            isMarqueeRunning = false;
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
            
            selectRandomPhotos();
            buildCarouselDOM();
            marqueeX = 0; // Reset to start on dynamic reload
            
            // Restart loop cleanly
            isMarqueeRunning = true;
            animateMarquee();
        }
    } catch (e) {
        console.warn("Failed background fetch of dynamic photos:", e);
    }
}
