/* ─────────────────────────────────────────────────────────────
   Skill Swap — shared helpers
   ───────────────────────────────────────────────────────────── */

/* A small, consistent line-icon set. Emoji are reserved for skills,
   avatars and celebrations; interface icons stay quiet and precise. */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1.5A5.5 5.5 0 0 1 9.5 14h5A5.5 5.5 0 0 1 20 19.5V21"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 21v-1a5.5 5.5 0 0 1 5.5-5.5h2A5.5 5.5 0 0 1 15.5 20v1"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18.5 14.2A5.5 5.5 0 0 1 22 19.5V21"/>',
  message: '<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V5.5A2.5 2.5 0 0 1 6 3h12.5A2.5 2.5 0 0 1 21 5.5z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M9 21h6"/>',
  micOff: '<path d="M9 9v2a3 3 0 0 0 4.2 2.7M15 10V6a3 3 0 0 0-5.9-.7"/><path d="M5 11a7 7 0 0 0 10.6 6.1M19 11a7 7 0 0 1-.5 2.6"/><path d="M12 18v3M9 21h6"/><path d="m3 3 18 18"/>',
  speaker: '<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  volume: '<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
  comment: '<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V5.5A2.5 2.5 0 0 1 6 3h12.5A2.5 2.5 0 0 1 21 5.5z"/>',
  trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  video: '<rect x="2" y="6" width="13" height="12" rx="2.5"/><path d="m15 10 6-3v10l-6-3"/>',
  videoOff: '<path d="M10.5 6H12a2.5 2.5 0 0 1 2.5 2.5v2.1M2 8.5V16a2.5 2.5 0 0 0 2.5 2.5h9M15 10.5l6-3v10l-6-3"/><path d="m3 3 18 18"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16.5 19.7 18l1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.6-1.5 1.2-1.5 2.5"/><path d="M12 17.5h.01"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  type: '<path d="M4 6V4h16v2M9 20h6M12 4v16"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 12h5"/><path d="M3 8h18"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8.5 12-1.5 9 5-3 5 3-1.5-9"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  leaf: '<path d="M20 4C12 4 5 8 5 15a5 5 0 0 0 5 5c7 0 10-7 10-16z"/><path d="M4 21c2-6 6-10 12-13"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',
  eyeOff: '<path d="m3 3 18 18"/><path d="M10.6 6.2A10.8 10.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6C3.6 8.6 2 12 2 12s3.5 6 10 6a10 10 0 0 0 4.1-.8"/>',
  hand: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5"/><path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 11V6a1.5 1.5 0 0 1 3 0v6"/><path d="M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5a6 6 0 0 1-4.5-2L3 15.5a1.7 1.7 0 0 1 2.6-2.1L8 16"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14.5a4.5 4.5 0 0 0 8 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/>',
  filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>'
};

function svgIcon(name, className) {
  var body = ICONS[name] || ICONS.sparkle;
  return '<svg class="icon ' + (className || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
}

/* ── Text & dates ───────────────────────────────────────────── */

function escapeHtml(value) {
  var d = document.createElement('div');
  d.textContent = value == null ? '' : String(value);
  return d.innerHTML;
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getInitials(name) {
  if (!name) return '?';
  return String(name).trim().split(/\s+/).map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2) || '?';
}

function isEmojiAvatar(value) {
  if (!value) return false;
  return /\p{Extended_Pictographic}/u.test(value) && String(value).length <= 8;
}

function safeImageUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '';
}

function avatarHTML(name, avatar, extraClass) {
  var cls = 'avatar' + (extraClass ? ' ' + extraClass : '');
  if (isEmojiAvatar(avatar)) {
    return '<span class="' + cls + ' avatar-emoji-wrap"><span class="avatar-emoji">' + escapeHtml(avatar) + '</span></span>';
  }
  var img = safeImageUrl(avatar);
  if (img) {
    return '<span class="' + cls + '"><img src="' + escapeAttr(img) + '" alt="" loading="lazy"></span>';
  }
  return '<span class="' + cls + '">' + escapeHtml(getInitials(name)) + '</span>';
}

function timeAgo(date) {
  if (!date) return '';
  var d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  var seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 45) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  if (seconds < 604800) return Math.floor(seconds / 86400) + 'd ago';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function formatSessionDate(date) {
  var d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' +
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatSessionTime(date) {
  var d = new Date(date);
  return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function joinedLabel(date) {
  var d = new Date(date);
  if (isNaN(d.getTime())) return 'New member';
  return 'Joined ' + d.toLocaleDateString([], { month: 'long', year: 'numeric' });
}

function localDateKey(date) {
  var d = new Date(date);
  if (isNaN(d.getTime())) return '';
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function toLocalInputValue(date) {
  var d = date ? new Date(date) : new Date();
  var pad = function (n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function addHours(date, hours) {
  var d = new Date(date);
  d.setHours(d.getHours() + hours);
  return d;
}

function pluralize(count, singular, plural) {
  return count + ' ' + (count === 1 ? singular : (plural || singular + 's'));
}

function debounce(fn, wait) {
  var timer;
  return function () {
    var args = arguments, self = this;
    clearTimeout(timer);
    timer = setTimeout(function () { fn.apply(self, args); }, wait || 250);
  };
}

/* ── Toasts ────────────────────────────────────────────────── */

function showToast(message, type) {
  type = type || 'info';
  var old = document.querySelector('.toast-stack');
  if (!old) {
    old = document.createElement('div');
    old.className = 'toast-stack';
    old.setAttribute('aria-live', 'polite');
    old.setAttribute('aria-atomic', 'false');
    document.body.appendChild(old);
  }
  var icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : '✨';
  var t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.setAttribute('role', 'status');
  t.innerHTML = '<span class="toast-icon">' + icon + '</span><span>' + escapeHtml(message) + '</span><button class="toast-close" aria-label="Dismiss">' + svgIcon('close') + '</button>';
  t.querySelector('.toast-close').addEventListener('click', function () { dismissToast(t); });
  old.appendChild(t);
  setTimeout(function () { dismissToast(t); }, 4200);
  return t;
}

function dismissToast(el) {
  if (!el || !el.parentNode) return;
  el.classList.add('removing');
  setTimeout(function () { if (el.parentNode) el.remove(); }, 220);
}

/* ── Speech (read aloud) ───────────────────────────────────── */

var speechQueue = [];
var speechActive = false;

function stripForSpeech(text) {
  return String(text || '')
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function getVoiceLanguage() {
  return localStorage.getItem('ss_voice_lang') || 'en-IN';
}

function speak(text, options) {
  options = options || {};
  if (!speechSupported()) {
    showToast('Read aloud is not available in this browser.', 'error');
    return false;
  }
  var clean = stripForSpeech(text);
  if (!clean) return false;
  if (options.replace !== false) stopSpeaking();
  var lang = options.lang || getVoiceLanguage();
  var chunks = clean.match(/[^.!?]+[.!?]*/g) || [clean];
  var buffer = '';
  chunks.forEach(function (chunk) {
    if ((buffer + chunk).length > 220) {
      if (buffer) speechQueue.push(buffer.trim());
      buffer = chunk;
    } else {
      buffer += chunk;
    }
  });
  if (buffer.trim()) speechQueue.push(buffer.trim());

  speechActive = true;
  updateSpeakButtons(true);
  playNextSpeech(lang, options.rate || 0.95);
  return true;
}

function playNextSpeech(lang, rate) {
  if (!speechQueue.length) {
    speechActive = false;
    updateSpeakButtons(false);
    return;
  }
  var utter = new SpeechSynthesisUtterance(speechQueue.shift());
  utter.lang = lang;
  utter.rate = rate;
  utter.pitch = 1;
  var voices = window.speechSynthesis.getVoices();
  var match = voices.find(function (v) { return v.lang === lang; }) ||
    voices.find(function (v) { return v.lang && v.lang.indexOf(lang.split('-')[0]) === 0; });
  if (match) utter.voice = match;
  utter.onend = function () { playNextSpeech(lang, rate); };
  utter.onerror = function () { speechActive = false; updateSpeakButtons(false); };
  window.speechSynthesis.speak(utter);
}

function stopSpeaking() {
  speechQueue = [];
  speechActive = false;
  if (speechSupported()) window.speechSynthesis.cancel();
  updateSpeakButtons(false);
}

function toggleSpeak(text) {
  if (speechActive) {
    stopSpeaking();
    showToast('Read aloud stopped.', 'info');
  } else {
    speak(text);
  }
}

function updateSpeakButtons(active) {
  document.querySelectorAll('[data-speak-toggle]').forEach(function (btn) {
    btn.classList.toggle('is-speaking', !!active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function speakPage() {
  var root = document.querySelector('main') ||
    document.getElementById('app-content') ||
    document.body;
  var parts = [];
  var title = document.querySelector('h1');
  if (title) parts.push(title.innerText);
  root.querySelectorAll('h1, h2, h3, p, .post-body, .profile-bio, .session-skill, .empty-state p').forEach(function (el) {
    if (el.closest('button, nav, .no-speak, .toast-stack, .sidebar, .topbar, .landing-nav, .site-footer, .modal-overlay')) return;
    var text = el.innerText.trim();
    if (text && parts.indexOf(text) === -1) parts.push(text);
  });
  if (!parts.length) parts.push(document.title);
  var text = parts.join('. ').slice(0, 2400);
  speak(text);
}

function initSpeechButtons() {
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-speak-toggle]');
    if (!btn) return;
    e.preventDefault();
    var text = btn.getAttribute('data-speak-text');
    if (!text) {
      var target = btn.getAttribute('data-speak-target');
      var el = target ? document.querySelector(target) : btn.closest('[data-speak]');
      text = el ? el.innerText : document.body.innerText;
    }
    if (btn.hasAttribute('data-speak-page')) speakPage();
    else toggleSpeak(text);
  });
}

/* ── Voice input ───────────────────────────────────────────── */

function attachVoiceInput(input, button, options) {
  if (!input || !button) return;
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    button.addEventListener('click', function () {
      showToast('Voice typing is not supported in this browser. Try Chrome on Android.', 'info');
    });
    button.classList.add('voice-unsupported');
    return;
  }
  var recog = null;
  var listening = false;
  button.addEventListener('click', function (e) {
    e.preventDefault();
    if (listening && recog) { recog.stop(); return; }
    recog = new Recognition();
    recog.lang = localStorage.getItem('ss_voice_lang') || 'en-IN';
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.continuous = false;
    listening = true;
    button.classList.add('listening');
    button.setAttribute('aria-pressed', 'true');
    showToast('Listening… speak now.', 'info');
    recog.onresult = function (event) {
      var text = event.results[0][0].transcript;
      if (options && options.replace === false) {
        input.value = (input.value ? input.value + ' ' : '') + text;
      } else {
        input.value = text;
      }
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    };
    recog.onerror = function (event) {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        showToast('Could not hear you. Please try again.', 'error');
      }
    };
    recog.onend = function () {
      listening = false;
      button.classList.remove('listening');
      button.setAttribute('aria-pressed', 'false');
    };
    try { recog.start(); } catch (err) { listening = false; button.classList.remove('listening'); }
  });
}

/* ── Comfort settings ──────────────────────────────────────── */

function applyComfort() {
  var size = localStorage.getItem('ss_text_size') || 'normal';
  var contrast = localStorage.getItem('ss_contrast') === '1';
  var calm = localStorage.getItem('ss_calm') === '1';
  document.body.classList.remove('text-large', 'text-xlarge', 'high-contrast', 'calm-motion');
  if (size === 'large') document.body.classList.add('text-large');
  if (size === 'xlarge') document.body.classList.add('text-xlarge');
  if (contrast) document.body.classList.add('high-contrast');
  if (calm) document.body.classList.add('calm-motion');
}

function cycleTextSize() {
  var order = ['normal', 'large', 'xlarge'];
  var current = localStorage.getItem('ss_text_size') || 'normal';
  var next = order[(order.indexOf(current) + 1) % order.length];
  localStorage.setItem('ss_text_size', next);
  applyComfort();
  showToast(next === 'normal' ? 'Text size reset.' : next === 'large' ? 'Text size increased.' : 'Text size is now extra large.', 'success');
  return next;
}

function toggleContrast() {
  var on = localStorage.getItem('ss_contrast') !== '1';
  localStorage.setItem('ss_contrast', on ? '1' : '0');
  applyComfort();
  showToast(on ? 'High contrast on.' : 'High contrast off.', 'success');
}

function toggleCalmMotion() {
  var on = localStorage.getItem('ss_calm') !== '1';
  localStorage.setItem('ss_calm', on ? '1' : '0');
  applyComfort();
  showToast(on ? 'Calm motion on.' : 'Calm motion off.', 'success');
}

/* ── Modals & confirms ─────────────────────────────────────── */

function closeModal() {
  var open = document.querySelector('.modal-overlay.open');
  if (!open) {
    document.body.classList.remove('modal-open');
    return;
  }
  open.classList.add('closing');
  document.body.classList.remove('modal-open');
  setTimeout(function () { if (open.parentNode) open.remove(); }, 180);
}

function openModal(innerHTML, options) {
  options = options || {};
  closeModal();
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = '<div class="modal ' + (options.className || '') + '" role="dialog" aria-modal="true">' +
    '<button class="modal-close" aria-label="Close">' + svgIcon('close') + '</button>' +
    innerHTML + '</div>';
  overlay.querySelector('.modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.body.appendChild(overlay);
  document.body.classList.add('modal-open');
  var first = overlay.querySelector('input, textarea, button:not(.modal-close)');
  if (first && options.focus !== false) setTimeout(function () { first.focus(); }, 60);
  return overlay;
}

function confirmAction(opts) {
  var overlay = openModal(
    '<div class="confirm-body">' +
      '<div class="confirm-icon ' + (opts.danger ? 'danger' : '') + '">' + (opts.icon || (opts.danger ? '🗑️' : '✨')) + '</div>' +
      '<h2>' + escapeHtml(opts.title || 'Are you sure?') + '</h2>' +
      '<p>' + escapeHtml(opts.message || '') + '</p>' +
    '</div>' +
    '<div class="modal-actions">' +
      '<button class="btn btn-ghost" data-cancel>Cancel</button>' +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm>' + escapeHtml(opts.confirmLabel || 'Confirm') + '</button>' +
    '</div>', { className: 'modal-sm' }
  );
  overlay.querySelector('[data-cancel]').addEventListener('click', closeModal);
  overlay.querySelector('[data-confirm]').addEventListener('click', function () {
    closeModal();
    if (opts.onConfirm) opts.onConfirm();
  });
  document.body.classList.remove('modal-open');
  document.body.classList.add('modal-open');
  return overlay;
}

/* ── Scroll reveal ─────────────────────────────────────────── */

function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.anim, .stagger').forEach(function (el) { el.classList.add('visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.anim:not(.visible), .stagger:not(.visible)').forEach(function (el) { observer.observe(el); });
}

/* ── Small utilities ───────────────────────────────────────── */

function copyText(text, successMessage) {
  var done = function () { showToast(successMessage || 'Copied to clipboard.', 'success'); };
  var fallback = function () {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      var ok = document.execCommand('copy');
      if (ok) done();
      else showToast('Could not copy. You can select the text instead.', 'error');
    } catch (e) {
      showToast('Could not copy. You can select the text instead.', 'error');
    }
    ta.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else {
    fallback();
  }
}

function openWindow(url) {
  var win = null;
  try {
    win = window.open(url, '_blank');
    if (win) win.opener = null;
  } catch (e) {}
  if (!win) window.location.href = url;
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function hashString(value) {
  var hash = 0;
  for (var i = 0; i < value.length; i++) hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

function intersection(a, b) {
  a = (a || []).map(function (s) { return String(s).toLowerCase().trim(); });
  b = (b || []).map(function (s) { return String(s).toLowerCase().trim(); });
  return a.filter(function (item) { return item && b.indexOf(item) !== -1; });
}

function findCategoryForSkill(skill) {
  var s = String(skill || '').toLowerCase();
  var match = SKILL_CATEGORIES.find(function (c) {
    if (s.indexOf(c.id) !== -1 || s.indexOf(c.label.toLowerCase()) !== -1) return true;
    return (SKILL_SUGGESTIONS[c.id] || []).some(function (sug) { return s.indexOf(sug.toLowerCase().split(' ')[0]) !== -1; });
  });
  return match || null;
}

function skillChipHTML(skill, mode) {
  var cat = findCategoryForSkill(skill);
  var icon = cat ? cat.icon : (mode === 'teach' ? '🎓' : '📚');
  return '<span class="skill-chip ' + (mode || '') + '">' + icon + ' ' + escapeHtml(skill) + '</span>';
}

/* Initialise things that should happen on every page. */
document.addEventListener('DOMContentLoaded', function () {
  applyComfort();
  initSpeechButtons();
  if (speechSupported()) {
    // Chrome populates voices asynchronously; a nudge helps the first click.
    window.speechSynthesis.getVoices();
  }
});
