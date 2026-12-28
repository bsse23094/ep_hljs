'use strict';

const assert = require('assert').strict;
const {JSDOM} = require('jsdom');
const common = require('ep_etherpad-lite/tests/backend/common');
const settingsModule = require('ep_etherpad-lite/node/utils/Settings');
const settings = settingsModule.default || settingsModule;
const plugin = require('../../../../index');
const store = require('../../../../lib/padLanguageStore');
const renderer = require('../../../../lib/exportRenderer');
const padManager = require('ep_etherpad-lite/node/db/PadManager');

describe(__filename, function () {
  before(async function () { await common.init(); });

  afterEach(async function () { await plugin.loadSettings('loadSettings', {settings}); });

  const render = async (configured) => {
    await plugin.loadSettings('loadSettings', {settings: {...settings, ep_hljs: configured}});
    const args = {content: ''};
    plugin.eejsBlock_editbarMenuLeft('eejsBlock_editbarMenuLeft', args, () => {});
    const document = new JSDOM(args.content).window.document;
    return document.querySelector('#ep_hljs_select');
  };
  const values = (select) => [...select.options].map((option) => option.value);

  it('renders the unchanged default picker when omitted or invalid', async function () {
    const original = await render({});
    assert.equal(original.hasAttribute('data-ep-hljs-filtered'), false);
    assert.equal(values(original).length, 21);
    assert.deepEqual(values(await render({languages: 'html'})), values(original));
  });

  it('renders configured options with localized labels', async function () {
    const languages = ['html', 'css', 'javascript', 'html', 'invalid'];
    const select = await render({languages});
    assert.equal(select.hasAttribute('data-ep-hljs-filtered'), true);
    assert.equal(select.getAttribute('data-l10n-id'), 'ep_hljs.label');
    assert.deepEqual(values(select), ['auto', 'off', 'html', 'css', 'javascript']);
    const html = select.querySelector('option[value="html"]');
    assert.equal(html.getAttribute('data-l10n-id'),
        'ep_hljs.language.html');
    assert.equal(select.querySelector('option[value="html"]').textContent, 'HTML');
  });

  it('keeps saved language and export when omitted', async function () {
    const padId = `lang-filter-existing-${common.randomString()}`;
    const pad = await padManager.getPad(padId, '\n');
    try {
      await store.set(padId, {language: 'ruby', autoDetect: false});
      const before = await renderer.renderLine(padId, 'def greet; end');
      assert.match(before, /hljs-keyword/);
      const select = await render({languages: ['html', 'css', 'javascript']});
      assert.equal(values(select).includes('ruby'), false);
      assert.deepEqual(await store.get(padId), {language: 'ruby', autoDetect: false});
      assert.equal(await renderer.renderLine(padId, 'def greet; end'), before);
    } finally {
      await pad.remove();
    }
  });

  it('keeps only Auto and Off when configured with an empty list', async function () {
    assert.deepEqual(values(await render({languages: []})), ['auto', 'off']);
  });
});
