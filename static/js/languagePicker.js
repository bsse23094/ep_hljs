'use strict';

// An existing pad can still use a language omitted from the configured
// picker (e.g. one saved before the setting was enabled). Keep that state
// visible, rather than displaying Auto or modifying the pad on page load.
// The disabled option is removed as soon as an offered mode is selected.
const setValue = (select, value, localize) => {
  if (select.hasAttribute('data-ep-hljs-filtered')) {
    const current = select.querySelector('option[data-ep-hljs-current]');
    if (current) current.remove();
    if (![...select.options].some((option) => option.value === value)) {
      const option = select.ownerDocument.createElement('option');
      option.value = value;
      option.disabled = true;
      option.setAttribute('data-ep-hljs-current', '');
      option.setAttribute('data-l10n-id', 'ep_hljs.current_unlisted');
      option.setAttribute('data-l10n-args', JSON.stringify({language: value}));
      option.textContent = localize('ep_hljs.current_unlisted', {language: value}) || value;
      select.append(option);
    }
  }
  select.value = value;
};

module.exports = {setValue};
