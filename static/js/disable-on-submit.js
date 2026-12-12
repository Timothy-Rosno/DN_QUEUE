/**
 * Simple Universal Page Blocker
 *
 * When any button is clicked or form is submitted:
 * - Disables ALL interactive elements (buttons, inputs, textareas, selects)
 * - Grays them out visually
 * - Prevents multiple submissions
 *
 * No fancy text changes, no configuration needed - just works.
 */

(function() {
    'use strict';

    let isSubmitting = false;

    // Expose globally so modal dialogs can call it when programmatically submitting forms
    window.disableAllInteractiveElements = function disableAllInteractiveElements() {
        if (isSubmitting) return; // Already disabled
        isSubmitting = true;

        // Disable all buttons
        document.querySelectorAll('button').forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
        });

        // Make inputs readonly EXCEPT hidden ones (IMPORTANT: readonly still submits values)
        document.querySelectorAll('input').forEach(input => {
            if (input.type !== 'hidden' && input.type !== 'checkbox' && input.type !== 'radio') {
                input.readOnly = true;
                input.style.opacity = '0.5';
                input.style.cursor = 'not-allowed';
            } else if (input.type === 'checkbox' || input.type === 'radio') {
                // For checkboxes and radios, disable pointer events but don't disable them
                input.style.pointerEvents = 'none';
                input.style.opacity = '0.5';
            }
        });

        // Make textareas readonly (IMPORTANT: readonly still submits values)
        document.querySelectorAll('textarea').forEach(textarea => {
            textarea.readOnly = true;
            textarea.style.opacity = '0.5';
            textarea.style.cursor = 'not-allowed';
        });

        // Disable pointer events on selects (can't make selects readonly)
        document.querySelectorAll('select').forEach(select => {
            select.style.pointerEvents = 'none';
            select.style.opacity = '0.5';
            select.style.cursor = 'not-allowed';
        });

        // Disable all links EXCEPT navigation links
        document.querySelectorAll('a').forEach(link => {
            // Keep navigation links active (links inside <nav> tags)
            if (!link.closest('nav')) {
                link.style.pointerEvents = 'none';
                link.style.opacity = '0.6';
            }
        });
    };

    // Undo disableAllInteractiveElements (used when a submit was blocked, or the page
    // is restored from the back/forward cache)
    window.enableAllInteractiveElements = function enableAllInteractiveElements() {
        if (!isSubmitting) return;
        isSubmitting = false;

        document.querySelectorAll('button').forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '';
            btn.style.cursor = '';
        });
        document.querySelectorAll('input, textarea').forEach(el => {
            el.readOnly = false;
            el.style.opacity = '';
            el.style.cursor = '';
            el.style.pointerEvents = '';
        });
        document.querySelectorAll('select').forEach(select => {
            select.style.pointerEvents = '';
            select.style.opacity = '';
            select.style.cursor = '';
        });
        document.querySelectorAll('a').forEach(link => {
            link.style.pointerEvents = '';
            link.style.opacity = '';
        });

        // Pages that gate their own buttons (e.g. submit_queue validation) re-apply their state
        if (typeof window.updateSubmitButtons === 'function') {
            window.updateSubmitButtons();
        }
    };

    // Intercept all form submissions
    document.addEventListener('submit', function(e) {
        const form = e.target;

        // Skip forms marked with data-no-disable attribute
        if (form.hasAttribute('data-no-disable')) {
            return;
        }

        // Skip forms with class 'no-disable'
        if (form.classList.contains('no-disable')) {
            return;
        }

        // Wait until every other submit handler has run. If any of them blocked the
        // submit (page validation), leave the page usable instead of locking it.
        setTimeout(function() {
            if (e.defaultPrevented) {
                return;
            }
            window.disableAllInteractiveElements();
        }, 0);

        // Let the form submit normally
    }, true); // Use capture phase to catch before other handlers

    // Back/forward cache can restore a locked page - unlock it
    window.addEventListener('pageshow', function(e) {
        if (e.persisted) {
            window.enableAllInteractiveElements();
        }
    });

    // Intercept all button clicks (for buttons that don't submit forms)
    document.addEventListener('click', function(e) {
        const target = e.target;

        // Check if clicked element is a button or inside a button
        const button = target.closest('button');

        if (button && button.type !== 'button') {
            // Skip buttons marked with data-no-disable attribute
            if (button.hasAttribute('data-no-disable')) {
                return;
            }

            // Skip buttons with class 'no-disable'
            if (button.classList.contains('no-disable')) {
                return;
            }

            // Skip common cancel/close buttons
            const buttonText = button.textContent.toLowerCase().trim();
            if (buttonText.includes('cancel') || buttonText.includes('close')) {
                return;
            }

            // Buttons inside a form are handled by the submit listener above, which only
            // locks the page once the submit actually goes through. Locking here would also
            // fire when the browser's own validation blocks the submit.
            if (button.form) {
                return;
            }

            // Only disable for submit buttons or buttons without explicit type="button"
            // Give a tiny delay to let the click handler execute first
            setTimeout(window.disableAllInteractiveElements, 10);
        }
    }, true);

})();
