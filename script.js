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

        // Track form submission if GA4 is available
        if (typeof gtag === 'function') {
            gtag('event', 'generate_lead', {
                event_category: 'form',
                event_label: 'whatsapp_consulta',
                matricula_length: matricula.length,
                codigo_postal: codigoPostal
            });
        }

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
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
