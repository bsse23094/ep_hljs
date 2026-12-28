'use strict';

const assert = require('assert').strict;
const {JSDOM} = require('jsdom');
const {normalize} = require('../../../../lib/pickerLanguages');
const {setValue} = require('../../../js/languagePicker');

describe(__filename, function () {
  it('leaves the default path disabled unless an array is configured', async function () {
    const warnings = [];
    assert.equal(normalize(undefined, (message) => warnings.push(message)), null);
    assert.equal(warnings.length, 0);
    assert.equal(normalize('python', (message) => warnings.push(message)), null);
    assert.equal(normalize(null, (message) => warnings.push(message)), null);
    assert.equal(warnings.length, 2);
  });

  it('keeps order, ignores duplicates and invalid IDs', async function () {
    const warnings = [];
    assert.deepEqual(normalize([], (message) => warnings.push(message)), []);
    assert.deepEqual(normalize(['html', 'css', 'javascript', 'css', 'auto', 'off']),
        ['html', 'css', 'javascript']);
    const mixed = ['python', 'unsupported', 3, null];
    assert.deepEqual(normalize(mixed, (message) => warnings.push(message)),
        ['python']);
    assert.deepEqual(normalize(['not-a-language'], (message) => warnings.push(message)), []);
    assert.equal(warnings.length, 2);
  });

  const makeSelect = (filtered) => new JSDOM(
      `<select ${filtered ? 'data-ep-hljs-filtered' : ''}>
        <option value="auto">Auto</option>
        <option value="off">Off</option>
        <option value="python">Python</option>
      </select>`).window.document.querySelector('select');

  it('does not add an option when the filter is disabled', async function () {
    const select = makeSelect(false);
    setValue(select, 'ruby', () => 'unused');
    assert.equal(select.options.length, 3);
    assert.equal(select.value, '');
  });

  it('retains an unlisted current language without making it selectable', async function () {
    const select = makeSelect(true);
    setValue(select, 'ruby', (key, {language}) => {
      assert.equal(key, 'ep_hljs.current_unlisted');
      assert.equal(language, 'ruby');
      return 'Current: ruby (not in picker)';
    });
    assert.equal(select.value, 'ruby');
    const current = select.querySelector('[data-ep-hljs-current]');
    assert.equal(current.disabled, true);
    assert.equal(current.textContent, 'Current: ruby (not in picker)');
    assert.equal(current.getAttribute('data-l10n-id'), 'ep_hljs.current_unlisted');
    assert.deepEqual(JSON.parse(current.getAttribute('data-l10n-args')), {language: 'ruby'});
    assert.deepEqual([...select.options].filter((option) => !option.disabled)
        .map((option) => option.value), ['auto', 'off', 'python']);
    setValue(select, 'python', () => 'unused');
    assert.equal(select.value, 'python');
    assert.equal(select.options.length, 3);
  });
});
