'use strict';

// This is the explicit language list in the default picker, not the registry
// of every language or alias accepted by highlight.js and padLanguageStore.
const options = Object.freeze([
  'javascript',
  'typescript',
  'python',
  'java',
  'c',
  'cpp',
  'csharp',
  'go',
  'ruby',
  'rust',
  'php',
  'bash',
  'sql',
  'json',
  'yaml',
  'xml',
  'html',
  'css',
  'markdown',
]);
const supported = new Set(options);

// null = disabled, so the default template is used unchanged.
// [] = enabled, but only the always-available Auto and Off modes are shown.
const normalize = (value, warn = () => {}) => {
  if (value === undefined) return null;
  if (!Array.isArray(value)) {
    warn('ep_hljs.languages must be an array; using the default language picker');
    return null;
  }
  const result = new Set();
  let invalid = false;
  for (const id of value) {
    if (id === 'auto' || id === 'off') continue;
    if (!supported.has(id)) {
      invalid = true;
      continue;
    }
    result.add(id);
  }
  if (invalid) warn('ep_hljs.languages contains unsupported picker IDs; ignoring those entries');
  return [...result];
};

module.exports = {normalize};
