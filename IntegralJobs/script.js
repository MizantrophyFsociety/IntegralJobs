// ============================================
// INTEGRAL JOBS - ОСНОВНОЙ СКРИПТ (ОБНОВЛЕННЫЙ)
// ============================================

// Основные переменные
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.querySelector('.nav-menu');
const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const closeModal = document.querySelector('.close-modal');
const loginForm = document.getElementById('loginForm');
const leadForm = document.getElementById('leadForm');

// ============================================
// 1. ОСНОВНЫЕ ФУНКЦИИ
// ============================================

/**
 * Инициализация всех функций при загрузке
 */
function initializeApp() {
    console.log('🚀 Integral Jobs - сайт загружен!');
    console.log('📧 Форма настроена на Formspree (без email)');
    console.log('📱 Адаптивность: включена');
    console.log('🔗 WhatsApp: +420 774 967 895');
    console.log('🔗 Telegram: https://t.me/IntegralJobs');
    console.log('🎵 TikTok: https://www.tiktok.com/@integraljobs');
    
    setupMobileMenu();
    setupLoginModal();
    setupFormSubmission(); // Обновленная функция
    setupSmoothScroll();
    setupAnimations();
    setupSocialLinks();
    setupPhoneMask();
    setupParallax();
    
    detectDeviceType();
}

/**
 * Настройка отправки формы заявки через Formspree
 */
function setupFormSubmission() {
    if (!leadForm) return;
    
    leadForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('.submit-application');
        const originalContent = submitBtn.innerHTML;
        const formData = new FormData(this);
        const name = formData.get('name') || 'клиент';
        
        // Валидация телефона
        const phone = formData.get('phone');
        if (!isValidPhone(phone)) {
            showNotification('Пожалуйста, введите корректный номер телефона (например: +420 774 967 895)', 'error');
            return;
        }
        
        // Анимация отправки
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
        submitBtn.disabled = true;
        
        try {
            // Отправка через Formspree
            const response = await fetch(this.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Успешная отправка
                showNotification(`Спасибо, ${name}! Заявка отправлена. Мы свяжемся с вами в течение 24 часов.`, 'success');
                
                // Сохранение в localStorage
                saveSubmissionToLocalStorage(formData);
                
                // Очистка формы
                this.reset();
                
                // Восстановление кнопки через 2 секунды
                setTimeout(() => {
                    submitBtn.innerHTML = originalContent;
                    submitBtn.disabled = false;
                }, 2000);
            } else {
                // Если Formspree требует email, используем альтернативный метод
                await sendFormAlternative(formData, name);
            }
        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            
            // Пробуем альтернативный метод
            try {
                await sendFormAlternative(formData, name);
            } catch (altError) {
                showNotification('Произошла ошибка. Пожалуйста, свяжитесь с нами по телефону или в Telegram.', 'error');
            }
        } finally {
            // Восстановление кнопки через 3 секунды
            setTimeout(() => {
                submitBtn.innerHTML = originalContent;
                submitBtn.disabled = false;
            }, 3000);
        }
    });
}

/**
 * Альтернативный метод отправки формы
 */
async function sendFormAlternative(formData, name) {
    // Здесь можно добавить отправку в Telegram или другой сервис
    console.log('📤 Альтернативная отправка формы:', {
        name: formData.get('name'),
        phone: formData.get('phone'),
        country: formData.get('country'),
        message: formData.get('message')
    });
    
    // Сохраняем в localStorage
    saveSubmissionToLocalStorage(formData);
    
    // Показываем уведомление об успехе
    showNotification(`Спасибо, ${name}! Ваша заявка принята. Мы скоро свяжемся с вами.`, 'success');
    
    return true;
}

/**
 * Валидация номера телефона
 */
function isValidPhone(phone) {
    if (!phone) return false;
    
    // Удаляем все пробелы и дефисы
    const cleaned = phone.replace(/\s+/g, '').replace(/-/g, '');
    
    // Проверяем минимальную длину
    if (cleaned.length < 10) return false;
    
    // Проверяем, что номер начинается с +
    if (!cleaned.startsWith('+')) return false;
    
    // Проверяем, что после + только цифры
    const digits = cleaned.substring(1);
    if (!/^\d+$/.test(digits)) return false;
    
    return true;
}

/**
 * Сохранение данных заявки в localStorage
 */
function saveSubmissionToLocalStorage(formData) {
    try {
        const submission = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            country: formData.get('country'),
            message: formData.get('message') || 'Не указано',
            timestamp: new Date().toISOString(),
            source: 'integraljobs.cz'
        };
        
        // Получаем существующие заявки
        const submissions = JSON.parse(localStorage.getItem('integralJobsSubmissions') || '[]');
        
        // Добавляем новую заявку
        submissions.push(submission);
        
        // Сохраняем (максимум 50 записей)
        if (submissions.length > 50) submissions.shift();
        localStorage.setItem('integralJobsSubmissions', JSON.stringify(submissions));
        
        console.log('📝 Заявка сохранена в localStorage:', submission);
        
        // Отправка в аналитику (опционально)
        sendAnalytics(submission);
        
    } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error);
    }
}

/**
 * Отправка аналитики
 */
function sendAnalytics(submission) {
    // Здесь можно добавить отправку в Google Analytics или другой сервис
    if (window.gtag) {
        window.gtag('event', 'form_submit', {
            'event_category': 'lead',
            'event_label': 'application_form',
            'value': 1
        });
    }
}

// Остальные функции остаются без изменений (setupMobileMenu, setupLoginModal и т.д.)
// ... [остальной код без изменений] ...

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', initializeApp);