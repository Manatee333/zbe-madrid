/**
 * ZBE Landing — Script
 *
 * Handles:
 * - Form submission → WhatsApp redirect
 * - Floating WhatsApp button
 * - Smooth scroll for anchor links
 */

(function () {
    'use strict';

    // ========================================
    // CONFIG — replace with your actual number
    // ========================================
    var WHATSAPP_NUMBER = '34XXXXXXXXX'; // Format: country code + number, no spaces/dashes

    /**
     * Send event to GA4 (safe wrapper).
     */
    function trackEvent(eventName, params) {
        if (typeof gtag === 'function') {
            gtag('event', eventName, params || {});
        }
    }

    /**
     * Build a WhatsApp wa.me URL with a pre-filled message.
     */
    function buildWhatsAppURL(matricula, codigoPostal) {
        var message = 'Hola, quiero consultar por mi coche.\n'
            + 'Matrícula: ' + matricula + '\n'
            + 'Código postal: ' + codigoPostal;
        return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    }

    /**
     * Normalize matrícula input: uppercase, trim.
     */
    function normalizeMatricula(value) {
        return value.trim().toUpperCase();
    }

    /**
     * Handle form submission.
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        var form = e.target;
        var matricula = normalizeMatricula(form.querySelector('[name="matricula"]').value);
        var codigoPostal = form.querySelector('[name="codigoPostal"]').value.trim();
        var whatsapp = form.querySelector('[name="whatsapp"]').value.trim();

        if (!matricula || !codigoPostal || !whatsapp) {
            return;
        }

        // Track form submission in GA4
        trackEvent('generate_lead', {
            form_location: form.id === 'heroForm' ? 'hero' : 'final_cta',
            codigo_postal: codigoPostal
        });

        var url = buildWhatsAppURL(matricula, codigoPostal);
        window.open(url, '_blank');
    }

    /**
     * Set up all WhatsApp links.
     */
    function setupWhatsAppLinks() {
        var genericURL = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Hola, quiero consultar sobre mi coche sin etiqueta.');

        var floatBtn = document.getElementById('whatsappFloat');
        if (floatBtn) {
            floatBtn.href = genericURL;
            floatBtn.target = '_blank';
            floatBtn.rel = 'noopener';
        }

        var footerBtn = document.getElementById('footerWhatsApp');
        if (footerBtn) {
            footerBtn.href = genericURL;
            footerBtn.target = '_blank';
            footerBtn.rel = 'noopener';
        }
    }

    /**
     * Auto-uppercase matrícula fields as user types.
     */
    function setupMatriculaFields() {
        var fields = document.querySelectorAll('[name="matricula"]');
        for (var i = 0; i < fields.length; i++) {
            fields[i].addEventListener('input', function () {
                var start = this.selectionStart;
                var end = this.selectionEnd;
                this.value = this.value.toUpperCase();
                this.setSelectionRange(start, end);
            });
        }
    }

    /**
     * Restrict código postal to digits only.
     */
    function setupCodigoPostalFields() {
        var fields = document.querySelectorAll('[name="codigoPostal"]');
        for (var i = 0; i < fields.length; i++) {
            fields[i].addEventListener('input', function () {
                this.value = this.value.replace(/[^0-9]/g, '').slice(0, 5);
            });
        }
    }

    /**
     * Track clicks on WhatsApp float & footer buttons.
     */
    function setupWhatsAppTracking() {
        var floatBtn = document.getElementById('whatsappFloat');
        if (floatBtn) {
            floatBtn.addEventListener('click', function () {
                trackEvent('whatsapp_click', { location: 'floating_button' });
            });
        }
        var footerBtn = document.getElementById('footerWhatsApp');
        if (footerBtn) {
            footerBtn.addEventListener('click', function () {
                trackEvent('whatsapp_click', { location: 'footer' });
            });
        }
    }

    /**
     * Track FAQ accordion opens.
     */
    function setupFAQTracking() {
        var items = document.querySelectorAll('.faq-item');
        for (var i = 0; i < items.length; i++) {
            items[i].addEventListener('toggle', function () {
                if (this.open) {
                    var question = this.querySelector('summary');
                    trackEvent('faq_open', {
                        question: question ? question.textContent.trim().slice(0, 100) : ''
                    });
                }
            });
        }
    }

    /**
     * Track which sections users see (scroll into view).
     */
    function setupSectionTracking() {
        if (!('IntersectionObserver' in window)) return;

        var sections = document.querySelectorAll('section[id]');
        var seen = {};

        var observer = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
                var entry = entries[i];
                var id = entry.target.id;
                if (entry.isIntersecting && !seen[id]) {
                    seen[id] = true;
                    trackEvent('section_view', { section: id });
                }
            }
        }, { threshold: 0.3 });

        for (var i = 0; i < sections.length; i++) {
            observer.observe(sections[i]);
        }
    }

    /**
     * Track scroll depth milestones (25%, 50%, 75%, 100%).
     */
    function setupScrollDepthTracking() {
        var milestones = { 25: false, 50: false, 75: false, 100: false };

        window.addEventListener('scroll', function () {
            var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            if (docHeight <= 0) return;
            var percent = Math.round((scrollTop / docHeight) * 100);

            var thresholds = [25, 50, 75, 100];
            for (var i = 0; i < thresholds.length; i++) {
                var t = thresholds[i];
                if (percent >= t && !milestones[t]) {
                    milestones[t] = true;
                    trackEvent('scroll_depth', { depth: t + '%' });
                }
            }
        });
    }

    /**
     * Initialize.
     */
    function init() {
        // Forms
        var heroForm = document.getElementById('heroForm');
        var finalForm = document.getElementById('finalForm');
        if (heroForm) heroForm.addEventListener('submit', handleFormSubmit);
        if (finalForm) finalForm.addEventListener('submit', handleFormSubmit);

        // WhatsApp links
        setupWhatsAppLinks();

        // Field enhancements
        setupMatriculaFields();
        setupCodigoPostalFields();

        // Analytics
        setupWhatsAppTracking();
        setupFAQTracking();
        setupSectionTracking();
        setupScrollDepthTracking();
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
