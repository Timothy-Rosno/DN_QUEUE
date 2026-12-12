/**
 * Decimal cap for number inputs
 *
 * For any <input type="number" step="..."> the user cannot type more decimal places
 * than the step allows:
 *   step="0.01" -> at most 2 decimal places (0.015 becomes 0.01)
 *   step="1"    -> whole numbers only (2.5 becomes 2)
 * Inputs without a step attribute, or with step="any", are left alone.
 *
 * Runs in the capture phase so page validation (e.g. the submit-button guard)
 * already sees the capped value.
 */
(function() {
    'use strict';

    function allowedDecimals(step) {
        if (!step || step === 'any') return null;
        const dot = step.indexOf('.');
        return dot === -1 ? 0 : step.length - dot - 1;
    }

    document.addEventListener('input', function(e) {
        const input = e.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'number') return;

        const decimals = allowedDecimals(input.getAttribute('step'));
        if (decimals === null) return;

        const value = input.value;
        const dot = value.indexOf('.');
        if (dot === -1) return;

        const extra = value.length - dot - 1;
        if (decimals === 0) {
            input.value = value.slice(0, dot);
        } else if (extra > decimals) {
            input.value = value.slice(0, dot + 1 + decimals);
        }
    }, true);
})();
