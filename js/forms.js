// ==================== FORM HANDLING ====================
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : '';

        const nameInput = this.querySelector('#name') || this.querySelector('[name="name"]');
        const phoneInput = this.querySelector('#phone') || this.querySelector('[name="phone"]');
        const dateInput = this.querySelector('#date') || this.querySelector('[name="date"]');
        const classInfoInput = this.querySelector('#class-info') || this.querySelector('[name="class-info"]');
        const childrenCountInput = this.querySelector('#children-count') || this.querySelector('[name="children-count"]');
        const venueInput = this.querySelector('#venue') || this.querySelector('[name="venue"]');
        const formStatus = this.querySelector('.september1-form-status');
        const classInfo = classInfoInput ? classInfoInput.value.trim() : '';
        const childrenCount = childrenCountInput ? childrenCountInput.value.trim() : '';
        const venue = venueInput ? venueInput.value.trim() : '';
        const isSeptemberLanding = document.body.classList.contains('september1-page');
        const requestDetails = [
            classInfo && `Класс / возраст детей: ${classInfo}`,
            childrenCount && `Количество детей: ${childrenCount}`,
            venue && `Площадка: ${venue}`
        ].filter(Boolean);
        const requestNote = requestDetails.join('. ');

        const orderData = {
            customerName: nameInput ? nameInput.value.trim() : 'Клиент',
            customerPhone: phoneInput ? phoneInput.value.trim() : '',
            eventDate: dateInput ? dateInput.value : '',
            source: isSeptemberLanding ? 'Лендинг «1 сентября»' : 'Сайт (Форма контактов)',
            comment: requestNote || (isSeptemberLanding ? 'Заявка с лендинга «1 сентября»' : 'Заявка с главной страницы сайта'),
            notes: requestNote
        };

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка заявки... ⏳';
        }
        if (formStatus) formStatus.textContent = 'Отправляем заявку…';

        try {
            if (!window.apiClient || typeof window.apiClient.createOrder !== 'function') {
                throw new Error('API client is unavailable');
            }
            await window.apiClient.createOrder(orderData);
            const successMessage = 'Спасибо! Заявка отправлена. Менеджер свяжется с вами для уточнения деталей.';
            showNotification(successMessage, 'success');
            if (formStatus) formStatus.textContent = successMessage;
            this.reset();
        } catch (err) {
            console.error('Could not submit contact form:', err);
            const errorMessage = 'Не удалось отправить заявку. Проверьте интернет или напишите нам в мессенджер.';
            showNotification(errorMessage, 'error');
            if (formStatus) formStatus.textContent = errorMessage;
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
}

// ==================== NOTIFICATION SYSTEM ====================
function showNotification(message, type = 'success') {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Add styles
    Object.assign(notification.style, {
        position: 'fixed',
        top: '100px',
        right: '20px',
        padding: '1rem 2rem',
        background: type === 'success' ? '#26de81' : '#ff6b9d',
        color: 'white',
        borderRadius: '10px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        animation: 'slideInRight 0.5s ease',
        fontWeight: '600',
        maxWidth: '400px'
    });

    // Add to body
    document.body.appendChild(notification);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 5000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    @media (max-width: 768px) {
        .nav-menu.active {
            display: flex;
            flex-direction: column;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            padding: 1rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            animation: slideDown 0.3s ease;
        }
    }
`;
document.head.appendChild(style);
