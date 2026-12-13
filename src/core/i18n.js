// Tiny i18n layer: English source strings are the keys; translations live in data/lang_*.js.
import { ID } from '../data/lang_id.js';
import { G, bus } from './game.js';

const TABLES = { en: null, id: ID };
export const LANGS = [['en', 'English'], ['id', 'Bahasa Indonesia']];

export function lang() { return G.settings?.lang || 'en'; }
export function setLang(l) { G.settings.lang = l; bus.emit('lang'); }

// Translate a string. Unknown strings fall back to English. {name} etc. are kept.
export function tr(s) {
  if (s == null) return s;
  const t = TABLES[lang()];
  if (!t) return s;
  return t[s] ?? s;
}

// Translate every text node / placeholder under a root element (used for HTML panels and HUD).
export function translateDOM(root) {
  const t = TABLES[lang()];
  if (!t || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const raw = n.nodeValue, key = raw.trim();
    if (key.length < 2) continue;
    const v = t[key];
    if (v && v !== key) n.nodeValue = raw.replace(key, v);
  }
  if (root.querySelectorAll) root.querySelectorAll('[placeholder],[title]').forEach((el) => {
    for (const a of ['placeholder', 'title']) { const v = el.getAttribute(a); if (v && t[v]) el.setAttribute(a, t[v]); }
  });
}

// Automatically translate any UI that is added or changed later.
export function startAutoTranslate(root) {
  let busy = false;
  const obs = new MutationObserver((muts) => {
    if (busy || lang() === 'en') return;
    busy = true;
    try {
      for (const m of muts) {
        if (m.type === 'characterData') { const p = m.target.parentNode; if (p) translateDOM(p); }
        else for (const node of m.addedNodes) { if (node.nodeType === 1) translateDOM(node); else if (node.nodeType === 3 && node.parentNode) translateDOM(node.parentNode); }
      }
    } finally { busy = false; }
  });
  obs.observe(root, { childList: true, subtree: true, characterData: true });
  translateDOM(root);
}
