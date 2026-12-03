/* ─────────────────────────────────────────────────────────────
   Skill Swap — app shell
   Sidebar, top bar, search, comfort panel and visual help.
   ───────────────────────────────────────────────────────────── */

var currentUser = null;

function initLayout(options) {
  options = options || {};
  return new Promise(function (resolve) {
    API.me(function (err, user) {
      if (!user) {
        window.location.href = 'auth.html';
        return;
      }
      currentUser = user;
      if (options.bare) {
        resolve(currentUser);
        return;
      }
      buildLayout();
      resolve(currentUser);
    });
  });
}

function buildLayout() {
  if (!currentUser) return;
  var loc = window.location.pathname.split('/').pop() || 'feed.html';
  var nav = [
    { href: 'feed.html', icon: 'home', label: 'Feed', hint: 'Skills and people' },
    { href: 'messages.html', icon: 'message', label: 'Messages', hint: 'Talk and swap' },
    { href: 'schedule.html', icon: 'calendar', label: 'Schedule', hint: 'Your sessions' },
    { href: 'profile.html?id=' + encodeURIComponent(currentUser.id), icon: 'user', label: 'Profile', hint: 'Your skills' }
  ];
  var navLinks = nav.map(function (item) {
    var active = loc === item.href.split('?')[0];
    return '<a href="' + item.href + '" class="side-link' + (active ? ' active' : '') + '"' + (active ? ' aria-current="page"' : '') + '>' +
      '<span class="side-icon">' + svgIcon(item.icon) + '</span>' +
      '<span class="side-copy"><strong>' + item.label + '</strong><small>' + item.hint + '</small></span>' +
      '<span class="side-active-dot"></span></a>';
  }).join('');
  var bottomLinks = nav.map(function (item) {
    var active = loc === item.href.split('?')[0];
    return '<a href="' + item.href + '" class="bottom-link' + (active ? ' active' : '') + '"' + (active ? ' aria-current="page"' : '') + '>' +
      svgIcon(item.icon) + '<span>' + item.label + '</span></a>';
  }).join('');

  var demoBanner = API.isDemo
    ? '<div class="demo-banner" role="status"><span class="demo-dot"></span><span><strong>Demo mode</strong> — explore freely. Nothing leaves this device.</span><button class="demo-exit" data-exit-demo>Exit demo</button></div>'
    : '';

  document.getElementById('app').innerHTML =
    '<a class="skip-link" href="#app-content">Skip to content</a>' +
    '<aside class="sidebar" id="sidebar" aria-label="Main navigation">' +
      '<a class="brand" href="feed.html" aria-label="Skill Swap home">' +
        '<img src="../assets/logo-mark.png" alt="" class="brand-mark">' +
        '<span class="brand-word">Skill<span>Swap</span></span>' +
      '</a>' +
      '<p class="side-kicker">Learn. Teach. Belong.</p>' +
      '<nav class="side-nav">' + navLinks + '</nav>' +
      '<div class="side-extras">' +
        '<button class="side-link side-button" data-help>' + svgIcon('help') + '<span class="side-copy"><strong>How it works</strong><small>A 30-second guide</small></span></button>' +
        '<button class="side-link side-button" data-comfort>' + svgIcon('type') + '<span class="side-copy"><strong>Comfort</strong><small>Listen, text size, contrast</small></span></button>' +
      '</div>' +
      '<div class="side-footer">' +
        '<a class="side-user" href="profile.html?id=' + encodeURIComponent(currentUser.id) + '">' +
          avatarHTML(currentUser.username, currentUser.avatar_url, 'avatar-md') +
          '<span class="side-user-copy"><strong>' + escapeHtml(currentUser.username) + '</strong><small>' + (API.isDemo ? 'Demo explorer' : 'View your profile') + '</small></span>' +
        '</a>' +
        '<button class="icon-btn side-logout" data-logout aria-label="Sign out">' + svgIcon('logout') + '</button>' +
      '</div>' +
    '</aside>' +
    '<div class="mobile-overlay" id="mobile-overlay" data-close-sidebar></div>' +
    '<div class="main-content">' +
      demoBanner +
      '<header class="topbar">' +
        '<button class="mobile-menu icon-btn" data-open-sidebar aria-label="Open menu">' + svgIcon('menu') + '</button>' +
        '<a class="topbar-brand" href="feed.html" aria-label="Skill Swap home"><img src="../assets/logo-mark.png" alt="" class="topbar-mark"><span class="topbar-word">Skill<span>Swap</span></span></a>' +
        '<div class="topbar-search" role="search">' +
          '<button class="search-open icon-btn" data-search-open aria-label="Search">' + svgIcon('search') + '</button>' +
          '<input id="global-search" type="search" placeholder="Search skills, people, moments…" aria-label="Search skills and people" autocomplete="off">' +
          '<button class="search-mic icon-btn" id="search-mic" aria-label="Search by voice">' + svgIcon('mic') + '</button>' +
          '<kbd class="search-kbd">/</kbd>' +
        '</div>' +
        '<div class="topbar-actions">' +
          '<button class="icon-btn topbar-action" data-speak-toggle data-speak-page aria-label="Read this page aloud" title="Read this page aloud">' + svgIcon('speaker') + '<span>Listen</span></button>' +
          '<button class="icon-btn topbar-action" data-comfort aria-label="Comfort settings" title="Comfort settings">' + svgIcon('type') + '<span>Comfort</span></button>' +
          '<a class="topbar-avatar" href="profile.html?id=' + encodeURIComponent(currentUser.id) + '" aria-label="Your profile">' + avatarHTML(currentUser.username, currentUser.avatar_url, 'avatar-sm') + '</a>' +
        '</div>' +
      '</header>' +
      '<main class="page-content" id="app-content" tabindex="-1"></main>' +
    '</div>' +
    '<nav class="bottom-nav" aria-label="Mobile navigation">' + bottomLinks + '</nav>';

  wireLayout();
  document.body.classList.add('app-ready');
}

function wireLayout() {
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('mobile-overlay');

  document.querySelectorAll('[data-open-sidebar]').forEach(function (btn) {
    btn.addEventListener('click', openSidebar);
  });
  document.querySelectorAll('[data-close-sidebar]').forEach(function (el) {
    el.addEventListener('click', closeSidebar);
  });
  document.querySelectorAll('[data-help]').forEach(function (btn) {
    btn.addEventListener('click', openHelpModal);
  });
  document.querySelectorAll('[data-comfort]').forEach(function (btn) {
    btn.addEventListener('click', openComfortPanel);
  });
  document.querySelectorAll('[data-logout]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      confirmAction({
        title: 'Sign out?',
        message: 'Your skills and conversations will be waiting when you return.',
        confirmLabel: 'Sign out',
        icon: '👋',
        onConfirm: logout
      });
    });
  });
  var exitDemo = document.querySelector('[data-exit-demo]');
  if (exitDemo) exitDemo.addEventListener('click', function () { API.exitDemo(); });

  var search = document.getElementById('global-search');
  if (search) {
    attachVoiceInput(search, document.getElementById('search-mic'));
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        openSearch(search.value.trim());
      }
    });
    document.querySelectorAll('[data-search-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { openSearch(search.value.trim()); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSidebar();
      closeModal();
    }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      if (search) { search.focus(); search.select(); }
    }
  });

  if (sidebar && overlay) {
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.innerWidth <= 900) closeSidebar();
    });
  }
}

function openSidebar() {
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('mobile-overlay');
  if (sidebar) sidebar.classList.add('open');
  if (overlay) overlay.classList.add('open');
  document.body.classList.add('sidebar-open');
}

function closeSidebar() {
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('mobile-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  document.body.classList.remove('sidebar-open');
}

function logout() {
  API.logout(function () {
    window.location.href = '../index.html';
  });
}

/* ── Search ────────────────────────────────────────────────── */

function openSearch(initialQuery) {
  var overlay = openModal(
    '<div class="search-modal-head">' +
      '<span class="eyebrow">' + svgIcon('search') + ' Find your next swap</span>' +
      '<h2>What do you want to learn?</h2>' +
      '<div class="search-big input-with-action">' +
        '<input class="input" id="search-modal-input" type="search" placeholder="Try “pasta”, “guitar”, or a person’s name…" value="' + escapeAttr(initialQuery || '') + '" autocomplete="off">' +
        '<button class="icon-btn" id="search-modal-mic" aria-label="Search by voice">' + svgIcon('mic') + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="search-results" id="search-results"></div>' +
    '<div class="search-categories" id="search-categories">' +
      '<p class="section-label">Browse by feeling</p>' +
      '<div class="search-cat-grid">' +
        SKILL_CATEGORIES.map(function (c) {
          return '<a class="search-cat" href="feed.html?category=' + c.id + '" style="--cat:' + c.color + ';--cat-tint:' + c.tint + '"><span>' + c.icon + '</span><strong>' + c.label + '</strong></a>';
        }).join('') +
      '</div>' +
    '</div>', { className: 'modal-search' }
  );
  var input = overlay.querySelector('#search-modal-input');
  var results = overlay.querySelector('#search-results');
  var categories = overlay.querySelector('#search-categories');
  attachVoiceInput(input, overlay.querySelector('#search-modal-mic'));

  var run = debounce(function () {
    var q = input.value.trim();
    if (!q) {
      results.innerHTML = '';
      categories.style.display = '';
      return;
    }
    categories.style.display = 'none';
    results.innerHTML = '<div class="search-loading"><span class="spinner spinner-sm"></span> Searching…</div>';
    var pending = 2;
    var people = [], posts = [];
    var finish = function () {
      pending--;
      if (pending > 0) return;
      var categoryMatches = SKILL_CATEGORIES.filter(function (c) {
        return c.label.toLowerCase().indexOf(q.toLowerCase()) !== -1 || c.id.indexOf(q.toLowerCase()) !== -1;
      });
      var html = '';
      if (categoryMatches.length) {
        html += '<div class="search-section"><p class="section-label">Skill worlds</p><div class="search-cat-grid compact">' +
          categoryMatches.map(function (c) {
            return '<a class="search-cat" href="feed.html?category=' + c.id + '" style="--cat:' + c.color + ';--cat-tint:' + c.tint + '"><span>' + c.icon + '</span><strong>' + c.label + '</strong></a>';
          }).join('') + '</div></div>';
      }
      if (people.length) {
        html += '<div class="search-section"><p class="section-label">People</p>' +
          people.map(function (u) {
            return '<a class="search-person" href="profile.html?id=' + encodeURIComponent(u.id) + '">' +
              avatarHTML(u.username, u.avatar_url, 'avatar-sm') +
              '<span><strong>' + escapeHtml(u.username) + '</strong><small>' +
              ((u.teach_skills || []).slice(0, 2).join(' · ') || 'New neighbour') + '</small></span>' +
              svgIcon('arrowRight') + '</a>';
          }).join('') + '</div>';
      }
      if (posts.length) {
        html += '<div class="search-section"><p class="section-label">Skills being shared</p>' +
          posts.slice(0, 6).map(function (p) {
            return '<a class="search-post" href="feed.html?q=' + encodeURIComponent(q) + '&focus=' + encodeURIComponent(p.id) + '">' +
              '<span class="search-post-icon">' + getCategoryInfo(p.category).icon + '</span>' +
              '<span><strong>' + escapeHtml(p.skill_tag) + '</strong><small>' + escapeHtml(p.body.slice(0, 96)) + (p.body.length > 96 ? '…' : '') + '</small></span>' +
              svgIcon('arrowRight') + '</a>';
          }).join('') + '</div>';
      }
      if (!html) {
        html = '<div class="search-empty"><span>🔎</span><h3>No matches yet</h3><p>Try a broader word, or browse a skill world below.</p><button class="btn btn-ghost btn-sm" data-show-cats>Browse skills</button></div>';
      }
      results.innerHTML = html;
      var showCats = results.querySelector('[data-show-cats]');
      if (showCats) showCats.addEventListener('click', function () { categories.style.display = ''; results.innerHTML = ''; input.focus(); });
    };

    API.searchUsers(q, function (err, users) {
      people = users || [];
      finish();
    });
    API.getPosts('all', function (err, allPosts) {
      posts = (allPosts || []).filter(function (p) {
        var cat = getCategoryInfo(p.category);
        return (p.body + ' ' + p.skill_tag + ' ' + p.author_name + ' ' + cat.label).toLowerCase().indexOf(q.toLowerCase()) !== -1;
      });
      finish();
    });
  }, 260);

  input.addEventListener('input', run);
  if (initialQuery) run();
  setTimeout(function () { input.focus(); input.select(); }, 80);
}

/* ── Comfort panel ─────────────────────────────────────────── */

function openComfortPanel() {
  var size = localStorage.getItem('ss_text_size') || 'normal';
  var contrast = localStorage.getItem('ss_contrast') === '1';
  var calm = localStorage.getItem('ss_calm') === '1';
  var voiceLang = localStorage.getItem('ss_voice_lang') || 'en-IN';
  var overlay = openModal(
    '<div class="modal-heading"><span class="eyebrow">' + svgIcon('type') + ' Make it yours</span><h2>Comfort settings</h2><p>Small changes that make the app easier to use.</p></div>' +
    '<div class="comfort-list">' +
      '<button class="comfort-row" data-comfort-listen><span class="comfort-icon">🔊</span><span><strong>Read this page aloud</strong><small>Hear the page in your chosen voice</small></span>' + svgIcon('speaker') + '</button>' +
      '<button class="comfort-row" data-comfort-size><span class="comfort-icon">Aa</span><span><strong>Text size</strong><small id="comfort-size-label">' + (size === 'normal' ? 'Normal' : size === 'large' ? 'Large' : 'Extra large') + '</small></span>' + svgIcon('type') + '</button>' +
      '<button class="comfort-row" data-comfort-contrast><span class="comfort-icon">◐</span><span><strong>High contrast</strong><small>' + (contrast ? 'On' : 'Off') + '</small></span>' + svgIcon('contrast') + '</button>' +
      '<button class="comfort-row" data-comfort-calm><span class="comfort-icon">🌿</span><span><strong>Calm motion</strong><small>' + (calm ? 'On' : 'Off') + '</small></span>' + svgIcon('leaf') + '</button>' +
    '</div>' +
    '<div class="form-group comfort-voice"><label for="voice-lang">' + svgIcon('globe') + ' Read-aloud voice</label>' +
      '<select class="select" id="voice-lang">' +
        VOICE_LANGUAGES.map(function (v) {
          return '<option value="' + v.id + '"' + (voiceLang === v.id ? ' selected' : '') + '>' + v.flag + ' ' + v.label + '</option>';
        }).join('') +
      '</select></div>' +
    '<p class="hint-text">Tip: look for the speaker icon beside posts and messages to hear just that piece.</p>',
    { className: 'modal-comfort' }
  );

  overlay.querySelector('[data-comfort-listen]').addEventListener('click', function () { closeModal(); speakPage(); });
  overlay.querySelector('[data-comfort-size]').addEventListener('click', function () {
    var next = cycleTextSize();
    overlay.querySelector('#comfort-size-label').textContent = next === 'normal' ? 'Normal' : next === 'large' ? 'Large' : 'Extra large';
  });
  overlay.querySelector('[data-comfort-contrast]').addEventListener('click', function () {
    toggleContrast();
    var small = overlay.querySelector('[data-comfort-contrast] small');
    small.textContent = localStorage.getItem('ss_contrast') === '1' ? 'On' : 'Off';
  });
  overlay.querySelector('[data-comfort-calm]').addEventListener('click', function () {
    toggleCalmMotion();
    var small = overlay.querySelector('[data-comfort-calm] small');
    small.textContent = localStorage.getItem('ss_calm') === '1' ? 'On' : 'Off';
  });
  overlay.querySelector('#voice-lang').addEventListener('change', function (e) {
    localStorage.setItem('ss_voice_lang', e.target.value);
    showToast('Read-aloud voice updated.', 'success');
  });
}

/* ── Help / how it works ───────────────────────────────────── */

function openHelpModal() {
  var overlay = openModal(
    '<div class="modal-heading"><span class="eyebrow">' + svgIcon('sparkle') + ' You are welcome here</span><h2>How Skill Swap works</h2><p>No money. No pressure. Just a fair exchange of things worth knowing.</p></div>' +
    '<div class="help-steps">' +
      '<div class="help-step"><span class="help-emoji">🎓</span><div><strong>Show one skill</strong><p>Teach something you already do — a recipe, a chord, a repair, a language.</p></div></div>' +
      '<div class="help-step"><span class="help-emoji">🤝</span><div><strong>Find a fair match</strong><p>We show people whose “want to learn” overlaps with your “can teach”.</p></div></div>' +
      '<div class="help-step"><span class="help-emoji">🌱</span><div><strong>Swap and grow</strong><p>Chat, plan a session, meet by video, and leave a kind review.</p></div></div>' +
    '</div>' +
    '<div class="help-note">' + svgIcon('speaker') + '<span>Prefer listening? Tap the speaker button anywhere in the app.</span></div>' +
    '<div class="modal-actions"><button class="btn btn-ghost" data-close-help>Close</button><button class="btn btn-primary" data-listen-help>' + svgIcon('speaker') + ' Listen to this guide</button></div>',
    { className: 'modal-help' }
  );
  overlay.querySelector('[data-close-help]').addEventListener('click', closeModal);
  overlay.querySelector('[data-listen-help]').addEventListener('click', function () {
    speak('How Skill Swap works. First, show one skill. Teach something you already do, like a recipe, a chord, a repair, or a language. Second, find a fair match. We show people whose want to learn overlaps with your can teach. Third, swap and grow. Chat, plan a session, meet by video, and leave a kind review. No money. No pressure. Just a fair exchange of things worth knowing.');
  });
}
