import { initSwarm } from './swarm.js';

const LANG_KEY = 'amony-lang';
const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileMq = window.matchMedia('(max-width: 767px)');
const desktopNavMq = window.matchMedia('(min-width: 900px)');

const ui = {
  fr: {
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    count: (n) => (n > 1 ? `${n} projets` : `${n} projet`),
    copied: 'Pseudo Discord copié',
    copyFail: 'Copiez le pseudo : Kários',
    sending: 'Envoi…',
  },
  en: {
    menuOpen: 'Open the menu',
    menuClose: 'Close the menu',
    count: (n) => (n > 1 ? `${n} projects` : `${n} project`),
    copied: 'Discord username copied',
    copyFail: 'Copy the username: Kários',
    sending: 'Sending…',
  },
};

function lang() {
  return document.documentElement.lang === 'en' ? 'en' : 'fr';
}

function t(key) {
  return ui[lang()][key];
}

function stamp() {
  document.querySelectorAll('[data-en]').forEach((el) => {
    if (!el.hasAttribute('data-fr')) el.setAttribute('data-fr', el.textContent.trim());
  });
  document.querySelectorAll('[data-alt-en]').forEach((el) => {
    if (!el.hasAttribute('data-alt-fr')) el.setAttribute('data-alt-fr', el.getAttribute('alt') || '');
  });
  document.querySelectorAll('[data-ph-en]').forEach((el) => {
    if (!el.hasAttribute('data-ph-fr')) el.setAttribute('data-ph-fr', el.getAttribute('placeholder') || '');
  });
  document.querySelectorAll('[data-aria-en]').forEach((el) => {
    if (!el.hasAttribute('data-aria-fr')) el.setAttribute('data-aria-fr', el.getAttribute('aria-label') || '');
  });
}

function apply(next) {
  const en = next === 'en';
  document.documentElement.lang = en ? 'en' : 'fr';
  document.querySelectorAll('[data-en]').forEach((el) => {
    el.textContent = en ? el.getAttribute('data-en') : el.getAttribute('data-fr');
  });
  document.querySelectorAll('[data-alt-en]').forEach((el) => {
    el.setAttribute('alt', en ? el.getAttribute('data-alt-en') : el.getAttribute('data-alt-fr'));
  });
  document.querySelectorAll('[data-ph-en]').forEach((el) => {
    el.setAttribute('placeholder', en ? el.getAttribute('data-ph-en') : el.getAttribute('data-ph-fr'));
  });
  document.querySelectorAll('[data-aria-en]').forEach((el) => {
    el.setAttribute('aria-label', en ? el.getAttribute('data-aria-en') : el.getAttribute('data-aria-fr'));
  });
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.setLang === (en ? 'en' : 'fr') ? 'true' : 'false');
  });
  const langue = document.getElementById('langue');
  if (langue) langue.value = en ? 'en' : 'fr';
  try { localStorage.setItem(LANG_KEY, en ? 'en' : 'fr'); } catch { /* private mode */ }
  syncMenuLabel();
  updateCount();
  if (dialog.open) fillLightbox();
}

const header = document.querySelector('.site-header');
const toggle = document.getElementById('nav-toggle');
const panel = document.getElementById('nav-panel');

function syncMenuLabel() {
  if (!toggle) return;
  const open = header.classList.contains('is-open');
  toggle.setAttribute('aria-label', open ? t('menuClose') : t('menuOpen'));
}

function closeMenu(focusToggle = false) {
  header.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('nav-lock');
  syncMenuLabel();
  if (focusToggle) toggle.focus();
}

toggle.addEventListener('click', () => {
  const open = header.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  document.body.classList.toggle('nav-lock', open && !desktopNavMq.matches);
  syncMenuLabel();
  if (open) panel.querySelector('a')?.focus();
});

panel.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (!desktopNavMq.matches) closeMenu();
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('is-open')) closeMenu(true);
});

document.addEventListener('click', (event) => {
  if (!header.classList.contains('is-open')) return;
  if (header.contains(event.target)) return;
  closeMenu();
});

desktopNavMq.addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});

window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 8);
}, { passive: true });

document.querySelectorAll('[data-set-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    apply(btn.dataset.setLang);
    const status = document.getElementById('lang-status');
    status.textContent = btn.dataset.setLang === 'en' ? 'English' : 'Français';
  });
});

const reel = document.getElementById('showreel');
const reelFallback = document.querySelector('.reel-fallback');

function markReel() {
  reel.classList.add('is-ready');
  if (reelFallback) reelFallback.hidden = true;
}

function setupReel() {
  const mobile = mobileMq.matches;
  const src = mobile ? 'video/showreel-9x16.mp4?v=2' : 'video/showreel-16x9.mp4?v=2';
  const poster = mobile ? 'video/poster-9x16.jpg' : 'video/poster-16x9.jpg';
  if (reel.dataset.src === src) return;
  const playing = !reel.paused && !reel.ended && reel.currentTime > 0;
  const time = reel.currentTime;
  reel.classList.remove('is-ready');
  if (reelFallback) reelFallback.hidden = false;
  reel.dataset.src = src;
  reel.poster = poster;
  reel.preload = 'metadata';
  reel.src = src;
  if (playing) {
    reel.addEventListener('loadedmetadata', () => {
      reel.currentTime = Math.min(time, (reel.duration || 22) - 0.1);
      reel.play().catch(() => {});
    }, { once: true });
  }
}

reel.addEventListener('loadeddata', markReel);
reel.addEventListener('play', markReel);
mobileMq.addEventListener('change', () => {
  if (reel.dataset.src) setupReel();
});

const reelWatch = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) {
    setupReel();
    reelWatch.disconnect();
  }
}, { rootMargin: '240px' });
reelWatch.observe(document.querySelector('.reel'));

const cards = [...document.querySelectorAll('.card')];
const countEl = document.getElementById('result-count');
const emptyEl = document.getElementById('result-empty');
let filter = 'all';

function visibleCards() {
  return cards.filter((card) => !card.hidden);
}

// La lightbox ne concerne que les cartes-boutons (la carte Free Fantasy World est un lien vers l'étude de cas).
function lbCards() {
  return visibleCards().filter((card) => card.tagName === 'BUTTON');
}

function updateCount() {
  const n = visibleCards().length;
  countEl.textContent = ui[lang()].count(n);
  emptyEl.hidden = n !== 0;
}

function layoutRows() {
  visibleCards().forEach((card, i) => card.classList.toggle('flip', i % 2 === 1));
}
cards.forEach((card) => {
  const img = card.querySelector('.card-media img');
  if (!img) return;
  const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
  if (ratio < 0.95) card.classList.add('is-portrait');
  if (/logo/i.test(img.getAttribute('src') || '')) card.classList.add('is-logo');
  card.style.setProperty('--ar', Math.min(1.6, Math.max(1, ratio)).toFixed(3));
});
layoutRows();

document.querySelector('.filters').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-filter]');
  if (!btn) return;
  filter = btn.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach((item) => {
    item.setAttribute('aria-pressed', item === btn ? 'true' : 'false');
  });
  cards.forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.cat !== filter;
  });
  layoutRows();
  updateCount();
  if (dialog.open) dialog.close();
});

const dialog = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCat = document.getElementById('lb-cat');
const lbTitle = document.getElementById('lb-title');
const lbCap = document.getElementById('lb-cap');
const lbFlag = document.getElementById('lb-flag');
const lbCount = document.getElementById('lb-count');
const variantBox = document.getElementById('lb-variants');
let lbIndex = 0;
let lastFocus = null;

function currentVariants() {
  const card = lbCards()[lbIndex];
  if (!card || !card.dataset.variants) return [];
  return card.dataset.variants.split('|');
}

function fillLightbox() {
  const list = lbCards();
  const card = list[lbIndex];
  if (!card) return;
  const img = card.querySelector('img');
  const variants = currentVariants();
  lbImg.src = variants[0] || card.dataset.src;
  lbImg.alt = lang() === 'en' ? img.getAttribute('data-alt-en') : img.getAttribute('data-alt-fr');
  lbCat.textContent = card.querySelector('.card-cat').textContent;
  lbTitle.textContent = card.querySelector('.card-title').textContent;
  lbCap.textContent = card.querySelector('.card-caption').textContent;
  const flag = card.querySelector('.flag');
  lbFlag.hidden = !flag;
  if (flag) lbFlag.textContent = flag.textContent;
  lbCount.textContent = `${lbIndex + 1} / ${list.length}`;
  variantBox.hidden = variants.length < 2;
  variantBox.querySelectorAll('button').forEach((button, index) => {
    button.hidden = !variants[index];
    button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
  });
  const single = list.length < 2;
  document.querySelector('.lb-prev').hidden = single;
  document.querySelector('.lb-next').hidden = single;
}

function openLightbox(card) {
  const list = lbCards();
  lbIndex = Math.max(0, list.indexOf(card));
  lastFocus = document.activeElement;
  fillLightbox();
  dialog.showModal();
}

function stepLightbox(delta) {
  const list = lbCards();
  if (!list.length) return;
  lbIndex = (lbIndex + delta + list.length) % list.length;
  fillLightbox();
}

cards.forEach((card) => {
  if (card.tagName !== 'BUTTON') return;
  card.addEventListener('click', () => openLightbox(card));
});

document.querySelector('.lb-prev').addEventListener('click', () => stepLightbox(-1));
document.querySelector('.lb-next').addEventListener('click', () => stepLightbox(1));
document.querySelector('.lb-close').addEventListener('click', () => dialog.close());

variantBox.addEventListener('click', (event) => {
  const button = event.target.closest('[data-variant]');
  if (!button) return;
  const src = currentVariants()[Number(button.dataset.variant)];
  if (!src) return;
  lbImg.src = src;
  variantBox.querySelectorAll('button').forEach((item) => {
    item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
  });
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => {
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
});

dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); }
  if (event.key === 'Home') { event.preventDefault(); lbIndex = 0; fillLightbox(); }
  if (event.key === 'End') {
    event.preventDefault();
    lbIndex = Math.max(0, visibleCards().length - 1);
    fillLightbox();
  }
});

document.querySelectorAll('[data-pick]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = document.getElementById('type');
    select.value = link.dataset.pick;
    select.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

const form = document.getElementById('project-form');
const success = document.getElementById('form-success');
const summary = document.getElementById('form-summary');
const formError = document.getElementById('form-error');
const submitLabel = document.getElementById('submit-label');

const rules = {
  nom: (value) => value.trim().length >= 2,
  contact: (value) => {
    const v = value.trim();
    if (v.length < 3) return false;
    if (v.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    return true;
  },
  type: (value) => value.trim() !== '',
  budget: (value) => value.trim().length > 0,
  delai: (value) => value.trim().length > 0,
  message: (value) => value.trim().length >= 10,
};

function fieldOf(name) {
  return form.elements[name];
}

function setFieldError(name, invalid) {
  const field = fieldOf(name);
  const error = document.getElementById(`err-${name}`);
  if (invalid) {
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
    error.hidden = false;
  } else {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    error.hidden = true;
  }
}

function validate() {
  let first = null;
  Object.keys(rules).forEach((name) => {
    const invalid = !rules[name](fieldOf(name).value);
    setFieldError(name, invalid);
    if (invalid && !first) first = fieldOf(name);
  });
  summary.hidden = !first;
  formError.hidden = true;
  if (first) {
    summary.focus();
    first.focus();
  }
  return !first;
}

Object.keys(rules).forEach((name) => {
  fieldOf(name).addEventListener('input', () => {
    if (fieldOf(name).getAttribute('aria-invalid') === 'true') {
      setFieldError(name, !rules[name](fieldOf(name).value));
      if (![...form.querySelectorAll('[aria-invalid="true"]')].length) summary.hidden = true;
    }
  });
});

function restoreSubmitLabel() {
  submitLabel.textContent = lang() === 'en'
    ? submitLabel.getAttribute('data-en')
    : submitLabel.getAttribute('data-fr');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validate()) return;
  const honey = form.elements._honey.value.trim();
  if (honey) {
    form.hidden = true;
    success.hidden = false;
    success.focus();
    return;
  }
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  submitLabel.textContent = t('sending');
  const data = Object.fromEntries(new FormData(form).entries());
  const subjectType = data.type ? ` — ${data.type}` : '';
  data._subject = `Nouveau projet — AMONY Léopold Junior${subjectType}`;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.trim())) data._replyto = data.contact.trim();
  try {
    const response = await fetch('https://formsubmit.co/ajax/leopoldamony@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === 'false' || payload.success === false) throw new Error('send');
    form.hidden = true;
    success.hidden = false;
    success.focus();
  } catch {
    formError.hidden = false;
    formError.focus();
    restoreSubmitLabel();
    submit.disabled = false;
    form.removeAttribute('aria-busy');
  }
});

const discord = document.getElementById('discord-copy');
const copyStatus = document.getElementById('copy-status');
const discordHint = document.getElementById('discord-hint');

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

discord.addEventListener('click', async () => {
  const ok = await copyText('Kários');
  const message = ok ? t('copied') : t('copyFail');
  discordHint.textContent = message;
  copyStatus.textContent = message;
  window.setTimeout(() => {
    discordHint.textContent = lang() === 'en'
      ? discordHint.getAttribute('data-en')
      : discordHint.getAttribute('data-fr');
  }, 2200);
});

const sections = ['travaux', 'gestion', 'competences', 'tarifs', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const navLinks = [...document.querySelectorAll('.nav-link')];
const sectionWatch = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -45% 0px', threshold: 0.01 });
sections.forEach((section) => sectionWatch.observe(section));

if (!reduceMq.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');
  // Reveal robuste : les blocs très hauts (projets + showreel) ne doivent jamais rester invisibles.
  const pending = new Set(document.querySelectorAll('.reveal'));
  const show = (el) => { el.classList.add('is-in'); pending.delete(el); };
  const sweep = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) show(el);
    });
  };
  const revealWatch = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      show(entry.target);
      revealWatch.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  pending.forEach((el) => revealWatch.observe(el));
  let sweepTick = 0;
  const queueSweep = () => { if (!sweepTick) sweepTick = requestAnimationFrame(() => { sweepTick = 0; sweep(); }); };
  window.addEventListener('scroll', queueSweep, { passive: true });
  window.addEventListener('resize', queueSweep);
  window.addEventListener('load', queueSweep);
  sweep();
  // Filet de sécurité : si quelque chose a bloqué, tout s'affiche après 4 s.
  setTimeout(() => pending.forEach((el) => show(el)), 4000);
}

try {
  stamp();
  let stored = 'fr';
  try { stored = localStorage.getItem(LANG_KEY) || 'fr'; } catch { stored = 'fr'; }
  apply(stored === 'en' ? 'en' : 'fr');
} finally {
  document.documentElement.classList.add('ready');
}


// Déroulement : survol / focus d'une étape = segment du cercle mis en avant (et inversement)
const processEl = document.querySelector('.process');
if (processEl) {
  const setActive = (n) => processEl.setAttribute('data-active', String(n));
  processEl.querySelectorAll('[data-step]').forEach((node) => {
    const n = node.getAttribute('data-step');
    node.addEventListener('pointerenter', () => setActive(n));
    node.addEventListener('pointerleave', () => setActive(0));
    node.addEventListener('focus', () => setActive(n));
    node.addEventListener('blur', () => setActive(0));
  });
}

initSwarm();
