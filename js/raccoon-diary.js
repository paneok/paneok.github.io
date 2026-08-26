// ==================== RACCOON DIARY (3-STEP DOUBLE PAGE SPREAD VERSION) ====================
function initRaccoonDiary() {
    const tabs = document.querySelectorAll('.diary-tab');
    const paper1 = document.getElementById('paper-1');
    const paper2 = document.getElementById('paper-2');
    
    if (tabs.length === 0 || !paper1 || !paper2) return;

    const diaryWrapper = document.querySelector('.diary-book-wrapper');
    const diaryContainer = document.querySelector('.diary-notebook-3d');
    const closedCover = document.querySelector('.diary-closed-cover');
    const btnCloseFullscreen = document.querySelector('.btn-close-fullscreen');
    
    if (!diaryWrapper || !diaryContainer) return;

    // Toggle Functions for inline diary opening/closing (No Native Fullscreen)
    const openFullscreen = () => {
        // Step 1: Add shifting class to slide the cover to the left by half of its width
        diaryWrapper.classList.add('diary-shifting');
        
        // Step 2: After 400ms (sliding done), start the flip-open rotation and fade-out
        setTimeout(() => {
            diaryWrapper.classList.add('diary-opening');
            
            // Step 3: After another 600ms (total 1000ms), reveal the open 3D notebook spread
            setTimeout(() => {
                diaryWrapper.classList.add('diary-fullscreen-active');
                diaryWrapper.classList.remove('diary-opening', 'diary-shifting');
                
                const currentActiveTab = document.querySelector('.diary-tab.active');
                const currentStep = currentActiveTab ? parseInt(currentActiveTab.getAttribute('data-diary-step'), 10) : 1;
                setStep(currentStep);
                setTimeout(scaleDiary, 100);
            }, 600);
        }, 400);
    };

    const closeFullscreen = () => {
        diaryWrapper.classList.remove('diary-fullscreen-active');
        
        setTimeout(() => {
            const currentActiveTab = document.querySelector('.diary-tab.active');
            const currentStep = currentActiveTab ? parseInt(currentActiveTab.getAttribute('data-diary-step'), 10) : 1;
            setStep(currentStep);
            scaleDiary();
        }, 100);
    };

    // Attach user click listeners to closed cover and close button
    if (closedCover) {
        closedCover.addEventListener('click', () => {
            openFullscreen();
        });
    }

    if (btnCloseFullscreen) {
        btnCloseFullscreen.addEventListener('click', (e) => {
            e.stopPropagation();
            closeFullscreen();
        });
    }

    // Get individual page elements
    const p1Front = paper1.querySelector('.page-front');
    const p1Back = paper1.querySelector('.page-back');
    const p2Front = paper2.querySelector('.page-front');
    const p2Back = paper2.querySelector('.page-back');

    // Clean up any old static page buttons inside pages to prevent duplicates
    document.querySelectorAll('.book-page .diary-page-btn').forEach(btn => btn.remove());

    // Dynamically create/inject a single pair of edge buttons directly on the book container
    let prevBtn = diaryContainer.querySelector('.diary-page-btn.prev-btn');
    let nextBtn = diaryContainer.querySelector('.diary-page-btn.next-btn');

    if (!prevBtn) {
        prevBtn = document.createElement('button');
        prevBtn.className = 'diary-page-btn prev-btn';
        prevBtn.innerHTML = '←';
        diaryContainer.appendChild(prevBtn);
    }
    if (!nextBtn) {
        nextBtn = document.createElement('button');
        nextBtn.className = 'diary-page-btn next-btn';
        nextBtn.innerHTML = '→';
        diaryContainer.appendChild(nextBtn);
    }

    // Attach click event listeners directly to pages for high-fidelity physical interaction
    if (p1Back) {
        p1Back.style.cursor = 'pointer';
        p1Back.addEventListener('click', (e) => {
            if (e.target.closest('.diary-page-btn')) return;
            const isMobile = window.innerWidth <= 768 || 
                             (window.innerWidth <= 992 && !diaryWrapper.classList.contains('diary-fullscreen-active'));
            if (!isMobile) {
                setStep(2); // Click left page on Spread B -> Activates Step 2 (12:00 и 17:00)
            }
        });
    }

    if (p2Front) {
        p2Front.style.cursor = 'pointer';
        p2Front.addEventListener('click', (e) => {
            if (e.target.closest('.diary-page-btn')) return;
            const isMobile = window.innerWidth <= 768 || 
                             (window.innerWidth <= 992 && !diaryWrapper.classList.contains('diary-fullscreen-active'));
            if (!isMobile) {
                setStep(2); // Click right page on Spread B -> Activates Step 2 (12:00 и 17:00)
            }
        });
    }

    let initialLoad = true;
    let prevStep = 1;
    let currentStep = 1;

    function flipPage(paper, forward) {
        if (forward) {
            paper.classList.remove('flip-backward');
            paper.classList.add('flip-forward');
        } else {
            paper.classList.remove('flip-forward');
            paper.classList.add('flip-backward');
        }
    }

    function setStep(step) {
        // Determine view mode
        const isMobile = window.innerWidth <= 768 || 
                         (window.innerWidth <= 992 && !diaryWrapper.classList.contains('diary-fullscreen-active'));

        // On desktop, clamp the step between 1 and 3 (mobile goes up to 4)
        if (!isMobile && step > 3) {
            step = 3;
        }

        currentStep = step;
        
        // Reset active tabs (handles both desktop and mobile tab elements)
        tabs.forEach(t => t.classList.remove('active'));
        
        // Activate matching tabs in all active tab elements
        const matchingTabs = document.querySelectorAll(`.diary-tab[data-diary-step="${step}"]`);
        matchingTabs.forEach(t => t.classList.add('active'));

        // Clear active page highlights on all pages
        const allPages = [p1Front, p1Back, p2Front, p2Back];
        allPages.forEach(p => {
            if (p) p.classList.remove('active-page');
        });

        // Get mobile pages viewport
        const viewport = diaryWrapper ? diaryWrapper.querySelector('.diary-pages-viewport') : null;

        // 1. DYNAMIC NAVIGATION ARROWS AND ACTIVE STYLES CONTROLLER
        if (!isMobile) {
            // Desktop Spread Mode / Fullscreen Sideways Mode
            if (step === 1) {
                prevBtn.style.display = 'none';
                nextBtn.style.display = 'flex';
                nextBtn.setAttribute('title', 'Дальше (12:00 и 17:00)');
                nextBtn.onclick = (e) => { e.stopPropagation(); setStep(2); };
                
                if (p1Front) p1Front.classList.add('active-page');
            } 
            else if (step === 2) {
                prevBtn.style.display = 'flex';
                prevBtn.setAttribute('title', 'Назад (08:30)');
                prevBtn.onclick = (e) => { e.stopPropagation(); setStep(1); };
                
                nextBtn.style.display = 'flex';
                nextBtn.setAttribute('title', 'Дальше (21:30)');
                nextBtn.onclick = (e) => { e.stopPropagation(); setStep(3); };
                
                if (p1Back) p1Back.classList.add('active-page');
                if (p2Front) p2Front.classList.add('active-page');
            } 
            else if (step === 3) {
                prevBtn.style.display = 'flex';
                prevBtn.setAttribute('title', 'Назад (12:00 и 17:00)');
                prevBtn.onclick = (e) => { e.stopPropagation(); setStep(2); };
                
                nextBtn.style.display = 'none';
                
                if (p2Back) p2Back.classList.add('active-page');
            }
        } else {
            // Mobile Stack Fallback Mode: Support 4 distinct steps (1 to 4)
            prevBtn.style.display = (step === 1) ? 'none' : 'flex';
            nextBtn.style.display = (step === 4) ? 'none' : 'flex';
            
            if (step > 1) {
                prevBtn.setAttribute('title', 'Назад');
                prevBtn.onclick = (e) => { e.stopPropagation(); setStep(step - 1); };
            }
            if (step < 4) {
                nextBtn.setAttribute('title', 'Вперед');
                nextBtn.onclick = (e) => { e.stopPropagation(); setStep(step + 1); };
            }

            // Highlight active mobile page individually (no overlaps)
            if (step === 1 && p1Front) p1Front.classList.add('active-page');
            if (step === 2 && p1Back) p1Back.classList.add('active-page');
            if (step === 3 && p2Front) p2Front.classList.add('active-page');
            if (step === 4 && p2Back) p2Back.classList.add('active-page');
        }

        // 2. 3D TRANSITION ANIMATIONS AND DECK LAYOUTS CONTROLLER
        if (isMobile) {
            paper1.classList.remove('hover-lift');
            paper2.classList.remove('hover-lift');

            paper1.classList.remove('mobile-active', 'card-flip-forward', 'card-flip-backward', 'card-flipped-static', 'slide-in-left', 'slide-out-right', 'slide-in-right', 'slide-out-left');
            paper2.classList.remove('mobile-active', 'card-flip-forward', 'card-flip-backward', 'card-flipped-static', 'slide-in-left', 'slide-out-right', 'slide-in-right', 'slide-out-left');

            // Clear inline displays on mobile so CSS transitions can drive layout
            if (p1Front) p1Front.style.display = '';
            if (p1Back) p1Back.style.display = '';
            if (p2Front) p2Front.style.display = '';
            if (p2Back) p2Back.style.display = '';

            // Apply the viewport step class to trigger the vertical slide-up transition in CSS
            if (viewport) {
                viewport.classList.remove('step-1', 'step-2', 'step-3', 'step-4');
                viewport.classList.add(`step-${step}`);
            }
            
            prevStep = step;
        } else {
            // Desktop 3D View: Restore regular layouts and clear viewport step classes
            if (viewport) {
                viewport.classList.remove('step-1', 'step-2', 'step-3', 'step-4');
            }

            if (p1Front) { p1Front.style.display = 'flex'; p1Front.style.opacity = '1'; }
            if (p1Back) { p1Back.style.display = 'flex'; p1Back.style.opacity = '1'; }
            if (p2Front) { p2Front.style.display = 'flex'; p2Front.style.opacity = '1'; }
            if (p2Back) { p2Back.style.display = 'flex'; p2Back.style.opacity = '1'; }

            if (step === 1) {
                if (initialLoad) {
                    paper1.classList.remove('flip-forward', 'flip-backward');
                    paper2.classList.remove('flip-forward', 'flip-backward');
                } else {
                    if (paper1.classList.contains('flip-forward')) flipPage(paper1, false);
                    if (paper2.classList.contains('flip-forward')) flipPage(paper2, false);
                }
                
                paper1.style.zIndex = '3';
                paper2.style.zIndex = '2';
            } 
            else if (step === 2) {
                if (initialLoad) {
                    paper1.classList.add('flip-forward');
                    paper2.classList.remove('flip-forward', 'flip-backward');
                } else {
                    if (!paper1.classList.contains('flip-forward')) flipPage(paper1, true);
                    if (paper2.classList.contains('flip-forward')) flipPage(paper2, false);
                }
                
                paper1.style.zIndex = '3';
                paper2.style.zIndex = '3';
            } 
            else if (step === 3) {
                if (initialLoad) {
                    paper1.classList.add('flip-forward');
                    paper2.classList.add('flip-forward');
                } else {
                    if (!paper1.classList.contains('flip-forward')) flipPage(paper1, true);
                    if (!paper2.classList.contains('flip-forward')) flipPage(paper2, true);
                }
                
                paper1.style.zIndex = '2';
                paper2.style.zIndex = '3';
            }

            // Set hover-lift active states on top-most visible sheets
            if (step === 1) {
                paper1.classList.add('hover-lift');
                paper2.classList.remove('hover-lift');
            } else if (step === 2) {
                paper1.classList.add('hover-lift');
                paper2.classList.add('hover-lift');
            } else if (step === 3) {
                paper1.classList.remove('hover-lift');
                paper2.classList.add('hover-lift');
            }
        }
        
        initialLoad = false;
        scaleDiary();
    }

    // Dynamic scale calculator: keep the desktop book ratio and fit the viewport width.
    const scaleDiary = () => {
        const idealW = 1000;
        const idealH = 850;
        const totalW = 1200; // Account for the hanging sidebar tabs (190px offset)
        
        if (!diaryWrapper.classList.contains('diary-fullscreen-active')) {
            diaryContainer.style.transform = '';
            diaryContainer.style.transformOrigin = '';
            diaryContainer.style.width = '';
            diaryContainer.style.height = '';
            diaryWrapper.style.height = '';
            return;
        }

        const w = window.innerWidth;

        // On mobile: reset all JS inline sizing — CSS handles single-page layout
        if (w <= 768) {
            diaryContainer.style.transform = '';
            diaryContainer.style.transformOrigin = '';
            diaryContainer.style.width = '';
            diaryContainer.style.height = '';
            diaryWrapper.style.height = '';
            return;
        }

        const padding = 40;
        // Calculate scale based on total content width (notebook + hanging tabs) to prevent clipping
        const scale = Math.min((w - padding) / totalW, 1.0);

        diaryContainer.style.width = `${idealW}px`;
        diaryContainer.style.height = `${idealH}px`;
        diaryContainer.style.transform = `scale(${scale})`;
        diaryContainer.style.transformOrigin = 'top center';
        diaryWrapper.style.height = `${idealH * scale}px`;
    };

    // Attach click listeners to tabs
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const step = parseInt(tab.getAttribute('data-diary-step'), 10);
            setStep(step);
        });
    });

    // Phone: a diary should turn like pages, not force the visitor to scroll
    // through a long book.  Keep vertical gestures for the page itself and
    // only react to deliberate horizontal swipes.
    const pagesViewport = diaryWrapper.querySelector('.diary-pages-viewport');
    let swipeStartX = 0;
    let swipeStartY = 0;
    let boundaryTouchX = 0;
    let boundaryTouchY = 0;

    if (pagesViewport) {
        pagesViewport.addEventListener('touchstart', (event) => {
            const touch = event.touches[0];
            swipeStartX = touch.clientX;
            swipeStartY = touch.clientY;
            boundaryTouchX = touch.clientX;
            boundaryTouchY = touch.clientY;
        }, { passive: true });

        // Some mobile browsers do not reliably chain scrolling from pages
        // that were hidden before a diary step became active. Hand the
        // vertical gesture to the document explicitly at either boundary.
        pagesViewport.addEventListener('touchmove', (event) => {
            if (window.innerWidth > 768 || !diaryWrapper.classList.contains('diary-fullscreen-active')) return;

            const touch = event.touches[0];
            const moveX = touch.clientX - boundaryTouchX;
            const scrollDelta = boundaryTouchY - touch.clientY;
            boundaryTouchX = touch.clientX;
            boundaryTouchY = touch.clientY;

            if (Math.abs(scrollDelta) <= Math.abs(moveX)) return;

            const activePage = pagesViewport.querySelector('.book-page.active-page');
            if (!activePage) return;

            const atTop = activePage.scrollTop <= 1;
            const atBottom = activePage.scrollTop + activePage.clientHeight >= activePage.scrollHeight - 1;
            const shouldHandOff = (scrollDelta < 0 && atTop) || (scrollDelta > 0 && atBottom);

            if (!shouldHandOff) return;

            if (event.cancelable) event.preventDefault();
            window.scrollBy(0, scrollDelta);
        }, { passive: false });

        pagesViewport.addEventListener('touchend', (event) => {
            if (window.innerWidth > 768 || !diaryWrapper.classList.contains('diary-fullscreen-active')) return;

            const touch = event.changedTouches[0];
            const deltaX = touch.clientX - swipeStartX;
            const deltaY = touch.clientY - swipeStartY;

            if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

            if (deltaX < 0 && currentStep < 4) setStep(currentStep + 1);
            if (deltaX > 0 && currentStep > 1) setStep(currentStep - 1);
        }, { passive: true });
    }

    // Handle viewport resize to switch layout styles and adapt scale
    window.addEventListener('resize', () => {
        const currentActiveTab = document.querySelector('.diary-tab.active');
        const currentStep = currentActiveTab ? parseInt(currentActiveTab.getAttribute('data-diary-step'), 10) : 1;
        setStep(currentStep);
        scaleDiary();
    });

    // Start at the first step
    setStep(1);
}
