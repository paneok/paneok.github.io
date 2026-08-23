// ==========================================================================
// FAQ ACCORDION & 1-MINUTE COST CALCULATOR QUIZ
// ==========================================================================

function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!questionBtn || !answer) return;

        questionBtn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    if (otherAnswer) otherAnswer.style.maxHeight = null;
                }
            });

            // Toggle current item
            if (isActive) {
                item.classList.remove('active');
                answer.style.maxHeight = null;
            } else {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });
}

function initCostCalculatorQuiz() {
    const quizContainer = document.getElementById('cost-quiz');
    if (!quizContainer) return;

    let currentStep = 1;
    const totalSteps = 3;

    const answers = {
        age: '5–7 лет',
        place: 'Квартира / Дом',
        show: 'Аниматор + Мыльные пузыри',
        price: '8 900 ₽'
    };

    const progressFill = quizContainer.querySelector('.quiz-progress-fill');
    const stepElements = quizContainer.querySelectorAll('.quiz-step');
    const nextBtn = quizContainer.querySelector('#quiz-next-btn');
    const prevBtn = quizContainer.querySelector('#quiz-prev-btn');
    const resultCard = quizContainer.querySelector('#quiz-result-step');
    const resultPrice = quizContainer.querySelector('#quiz-calculated-price');
    const resultWaBtn = quizContainer.querySelector('#quiz-wa-btn');

    function updateQuizUI() {
        // Update progress bar
        if (progressFill) {
            const progress = (currentStep / totalSteps) * 100;
            progressFill.style.width = `${progress}%`;
        }

        // Show/hide steps
        stepElements.forEach((step, idx) => {
            step.classList.toggle('active', idx + 1 === currentStep);
        });

        // Toggle Prev button visibility
        if (prevBtn) {
            prevBtn.style.display = currentStep > 1 && currentStep <= totalSteps ? 'inline-block' : 'none';
        }

        if (nextBtn) {
            if (currentStep === totalSteps) {
                nextBtn.textContent = 'Рассчитать стоимость 🎉';
            } else if (currentStep > totalSteps) {
                nextBtn.style.display = 'none';
            } else {
                nextBtn.textContent = 'Далее →';
                nextBtn.style.display = 'inline-block';
            }
        }

        // Final result calculations
        if (currentStep > totalSteps && resultCard) {
            stepElements.forEach(step => step.classList.remove('active'));
            resultCard.classList.add('active');
            if (prevBtn) prevBtn.style.display = 'none';

            let basePrice = 8900;
            if (answers.age === '2–4 года') basePrice = 7500;
            if (answers.age === '8–12 лет') basePrice = 11500;
            if (answers.show.includes('Крио') || answers.show.includes('Бумажное')) basePrice += 4000;

            const formattedPrice = `от ${basePrice.toLocaleString('ru-RU')} ₽`;
            if (resultPrice) resultPrice.textContent = formattedPrice;

            if (resultWaBtn) {
                const message = encodeURIComponent(
                    `Здравствуйте! Рассчитал праздник на сайте: Возраст: ${answers.age}, Локация: ${answers.place}, Формат: ${answers.show}. Ориентир цены: ${formattedPrice}. Подскажите, свободна ли дата?`
                );
                resultWaBtn.href = `https://wa.me/79944336803?text=${message}`;
            }
        }
    }

    // Option selection handling
    quizContainer.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', () => {
            const parentStep = option.closest('.quiz-step');
            if (!parentStep) return;

            parentStep.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');

            const key = option.getAttribute('data-key');
            const val = option.getAttribute('data-value');
            if (key && val) {
                answers[key] = val;
            }
        });
    });

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentStep <= totalSteps) {
                currentStep++;
                updateQuizUI();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateQuizUI();
            }
        });
    }

    updateQuizUI();
}

function initFeaturedTabs() {
    const tabBtns = document.querySelectorAll('.featured-tab-btn');
    const heroCards = document.querySelectorAll('.featured-card-hero');
    const showCards = document.querySelectorAll('.featured-card-show');

    if (!tabBtns.length) return;

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const target = btn.getAttribute('data-target');
            if (target === 'heroes') {
                heroCards.forEach(c => c.style.display = 'flex');
                showCards.forEach(c => c.style.display = 'none');
            } else if (target === 'shows') {
                heroCards.forEach(c => c.style.display = 'none');
                showCards.forEach(c => c.style.display = 'flex');
            } else {
                heroCards.forEach(c => c.style.display = 'flex');
                showCards.forEach(c => c.style.display = 'flex');
            }
        });
    });
}

// Auto-run on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initFAQAccordion();
        initCostCalculatorQuiz();
        initFeaturedTabs();
    });
} else {
    initFAQAccordion();
    initCostCalculatorQuiz();
    initFeaturedTabs();
}
