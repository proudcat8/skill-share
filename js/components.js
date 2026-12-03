/* ─────────────────────────────────────────────────────────────
   Skill Swap — shared UI components
   ───────────────────────────────────────────────────────────── */

function renderPostCard(post, options) {
  options = options || {};
  var cat = getCategoryInfo(post.category);
  var isTeach = post.type === 'teach';
  var isOwn = currentUser && post.author_id === currentUser.id;
  var authorAvatar = post.author_avatar || (isOwn ? currentUser.avatar_url : '');
  var speakText = (post.author_name || 'Someone') + ' shared: ' + post.body + '. Skill: ' + post.skill_tag + '. Category: ' + cat.label;
  var deleteBtn = isOwn
    ? '<button class="post-action danger-ghost" data-delete-post="' + escapeAttr(post.id) + '" aria-label="Delete post">' + svgIcon('trash') + '<span class="action-label">Delete</span></button>'
    : '';

  return '<article class="post-card anim visible" data-post-id="' + escapeAttr(post.id) + '">' +
    '<header class="post-head">' +
      '<a href="profile.html?id=' + encodeURIComponent(post.author_id) + '" class="avatar-link" aria-label="View ' + escapeAttr(post.author_name) + '">' +
        avatarHTML(post.author_name, authorAvatar, 'avatar-md') +
      '</a>' +
      '<div class="post-meta">' +
        '<a class="post-author" href="profile.html?id=' + encodeURIComponent(post.author_id) + '">' + escapeHtml(post.author_name) + '</a>' +
        '<div class="post-sub"><span>' + timeAgo(post.created_at) + '</span><span class="dot-sep">·</span><span>' + cat.icon + ' ' + escapeHtml(cat.label) + '</span></div>' +
      '</div>' +
      '<span class="post-badge ' + (isTeach ? 'teach' : 'learn') + '">' + (isTeach ? '🎓 Teaching' : '📚 Learning') + '</span>' +
    '</header>' +
    '<p class="post-body">' + escapeHtml(post.body) + '</p>' +
    '<div class="post-skill-row">' +
      '<span class="skill-chip" style="--chip:' + cat.color + ';--chip-tint:' + cat.tint + '">' + cat.icon + ' ' + escapeHtml(post.skill_tag) + '</span>' +
    '</div>' +
    '<footer class="post-actions">' +
      '<button class="post-action' + (post.liked ? ' liked' : '') + '" data-like-post="' + escapeAttr(post.id) + '" aria-label="' + (post.liked ? 'Unlike' : 'Like') + ' this post" aria-pressed="' + (post.liked ? 'true' : 'false') + '">' +
        svgIcon('heart') + '<span class="like-count">' + (post.like_count || 0) + '</span><span class="action-label">Like</span>' +
      '</button>' +
      '<button class="post-action" data-toggle-comments="' + escapeAttr(post.id) + '" aria-label="Show comments">' +
        svgIcon('comment') + '<span class="comment-count">' + (post.comments_count || 0) + '</span><span class="action-label">Comment</span>' +
      '</button>' +
      '<button class="post-action" data-speak-toggle data-speak-text="' + escapeAttr(speakText) + '" aria-label="Read this post aloud">' +
        svgIcon('speaker') + '<span class="action-label">Listen</span>' +
      '</button>' +
      deleteBtn +
    '</footer>' +
    '<section class="comments-section" id="comments-' + escapeAttr(post.id) + '">' +
      '<div class="comments-list" id="comments-list-' + escapeAttr(post.id) + '"></div>' +
      '<div class="comment-input-row">' +
        '<input class="input input-sm" id="comment-input-' + escapeAttr(post.id) + '" placeholder="Write a comment…" aria-label="Write a comment">' +
        '<button class="icon-btn icon-btn-gold" data-voice-for="comment-input-' + escapeAttr(post.id) + '" aria-label="Speak your comment">' + svgIcon('mic') + '</button>' +
        '<button class="btn btn-primary btn-sm" data-add-comment="' + escapeAttr(post.id) + '">Post</button>' +
      '</div>' +
    '</section>' +
  '</article>';
}

function renderComment(comment) {
  var isOwn = currentUser && comment.author_id === currentUser.id;
  var deleteBtn = isOwn
    ? '<button class="post-action danger-ghost comment-delete" data-delete-comment="' + escapeAttr(comment.id) + '" aria-label="Delete comment">' + svgIcon('close') + '</button>'
    : '';
  return '<div class="comment" data-comment-id="' + escapeAttr(comment.id) + '">' +
    avatarHTML(comment.author_name, comment.author_avatar, 'avatar-xs') +
    '<div class="comment-content">' +
      '<div class="comment-author">' + escapeHtml(comment.author_name) + '<span class="comment-time">' + timeAgo(comment.created_at) + '</span></div>' +
      '<div class="comment-text">' + escapeHtml(comment.body) + '</div>' +
    '</div>' +
    '<button class="post-action comment-speak" data-speak-toggle data-speak-text="' + escapeAttr(comment.author_name + ' says: ' + comment.body) + '" aria-label="Read comment aloud">' + svgIcon('speaker') + '</button>' +
    deleteBtn +
  '</div>';
}

function renderEmptyState(opts) {
  opts = opts || {};
  return '<div class="empty-state anim visible">' +
    '<div class="empty-icon">' + (opts.icon || '✨') + '</div>' +
    '<h3>' + escapeHtml(opts.title || 'Nothing here yet') + '</h3>' +
    '<p>' + escapeHtml(opts.text || '') + '</p>' +
    (opts.action || '') +
  '</div>';
}

function renderStars(rating, sizeClass) {
  var full = Math.round(Number(rating) || 0);
  var stars = '';
  for (var i = 1; i <= 5; i++) {
    stars += '<span class="star ' + (i <= full ? 'filled' : '') + '">' + (i <= full ? '★' : '☆') + '</span>';
  }
  return '<span class="stars ' + (sizeClass || '') + '" aria-label="' + full + ' out of 5 stars">' + stars + '</span>';
}

function renderSessionCard(session) {
  var isOrg = session.organizer_id === currentUser.id;
  var otherName = isOrg ? session.participant_name : session.organizer_name;
  var otherAvatar = isOrg ? session.participant_avatar : session.organizer_avatar;
  var otherId = isOrg ? session.participant_id : session.organizer_id;
  var status = SESSION_STATUS[session.status] || SESSION_STATUS.pending;
  var actions = '';
  if (session.status === 'accepted') {
    actions += '<button class="btn btn-primary btn-sm" onclick="joinSession(\'' + escapeAttr(session.id) + '\')">' + svgIcon('video') + ' Join call</button>';
  }
  if (session.status === 'pending' && !isOrg) {
    actions += '<button class="btn btn-success btn-sm" onclick="respondSession(\'' + escapeAttr(session.id) + '\',\'accepted\')">' + svgIcon('check') + ' Accept</button>';
    actions += '<button class="btn btn-ghost btn-sm" onclick="respondSession(\'' + escapeAttr(session.id) + '\',\'declined\')">Decline</button>';
  }
  if (session.status !== 'cancelled' && session.status !== 'declined') {
    actions += '<button class="btn btn-ghost btn-sm" onclick="cancelSession(\'' + escapeAttr(session.id) + '\')">Cancel</button>';
  }
  var roleText = isOrg ? 'You are teaching' : 'You are learning';
  var speak = roleText + ' with ' + otherName + '. Skill: ' + session.skill_tag + '. ' + formatSessionDate(session.scheduled_at) + '. ' + session.duration + ' minutes. Status: ' + status.label + '.';

  return '<article class="session-card" data-session-id="' + escapeAttr(session.id) + '">' +
    '<div class="session-top">' +
      '<a href="profile.html?id=' + encodeURIComponent(otherId) + '" class="session-person">' +
        avatarHTML(otherName, otherAvatar, 'avatar-sm') +
        '<span><strong>' + escapeHtml(otherName) + '</strong><small>' + roleText + '</small></span>' +
      '</a>' +
      '<span class="status-badge ' + status.className + '">' + status.icon + ' ' + status.label + '</span>' +
    '</div>' +
    '<h3 class="session-skill">' + escapeHtml(session.skill_tag) + '</h3>' +
    (session.description ? '<p class="session-desc">' + escapeHtml(session.description) + '</p>' : '') +
    '<div class="session-meta">' + svgIcon('calendar') + '<span>' + formatSessionDate(session.scheduled_at) + '</span><span class="dot-sep">·</span>' + svgIcon('clock') + '<span>' + session.duration + ' min</span></div>' +
    '<div class="session-actions">' + actions +
      '<button class="icon-btn" data-speak-toggle data-speak-text="' + escapeAttr(speak) + '" aria-label="Read session aloud">' + svgIcon('speaker') + '</button>' +
    '</div>' +
  '</article>';
}

function renderConversationItem(conv) {
  var preview = conv.last_message || 'Start the conversation';
  if (preview.indexOf('[VIDEO CALL]') === 0) preview = '📹 Video call';
  if (preview.indexOf('[PHONE CALL]') === 0) preview = '📞 Phone call';
  return '<button class="conv-item" data-open-conv="' + escapeAttr(conv.id) + '" data-other-id="' + escapeAttr(conv.other_id) + '" data-other-name="' + escapeAttr(conv.other_name) + '" data-other-avatar="' + escapeAttr(conv.other_avatar || '') + '">' +
    avatarHTML(conv.other_name, conv.other_avatar, 'avatar-md') +
    '<span class="conv-copy">' +
      '<span class="conv-row"><strong>' + escapeHtml(conv.other_name) + '</strong><time>' + (conv.last_message_at ? timeAgo(conv.last_message_at) : '') + '</time></span>' +
      '<span class="conv-row"><span class="conv-last">' + escapeHtml(preview) + '</span>' +
        (conv.unread > 0 ? '<span class="conv-unread">' + conv.unread + '</span>' : '') +
      '</span>' +
    '</span>' +
  '</button>';
}

function openScheduleModal(opts) {
  opts = opts || {};
  var fixedPerson = opts.userId
    ? '<div class="selected-person">' + avatarHTML(opts.username || 'Member', opts.avatar, 'avatar-sm') + '<span><strong>' + escapeHtml(opts.username || 'Member') + '</strong><small>Skill swap partner</small></span>' + svgIcon('check') + '</div>'
    : '<div class="form-group"><label for="sched-person">' + svgIcon('user') + ' Who do you want to swap with?</label>' +
        '<div class="input-with-action"><input class="input" id="sched-person" placeholder="Search a username…" autocomplete="off">' +
        '<button class="icon-btn" id="sched-person-mic" aria-label="Speak a username">' + svgIcon('mic') + '</button></div>' +
        '<div class="person-results" id="sched-person-results"></div></div>';

  var overlay = openModal(
    '<div class="modal-heading"><span class="eyebrow">' + svgIcon('calendar') + ' New swap</span><h2>Plan a session</h2><p>Pick a time that feels easy for both of you.</p></div>' +
    '<form id="schedule-form">' +
      fixedPerson +
      '<div class="form-group"><label for="sched-skill">' + svgIcon('sparkle') + ' What will you swap?</label>' +
        '<div class="input-with-action"><input class="input" id="sched-skill" placeholder="e.g. Pasta making, Guitar chords" value="' + escapeAttr(opts.skill || '') + '" required>' +
        '<button class="icon-btn" id="sched-skill-mic" type="button" aria-label="Speak a skill">' + svgIcon('mic') + '</button></div></div>' +
      '<div class="form-group"><label for="sched-desc">' + svgIcon('edit') + ' A little detail <span class="label-optional">(optional)</span></label>' +
        '<textarea class="textarea" id="sched-desc" rows="2" placeholder="What would you like to cover?"></textarea></div>' +
      '<div class="form-group"><label>' + svgIcon('clock') + ' When?</label>' +
        '<div class="quick-chips" id="sched-quick-dates">' +
          '<button type="button" class="quick-chip" data-hours="3">In 3 hours</button>' +
          '<button type="button" class="quick-chip" data-tomorrow="18">Tomorrow, 6 PM</button>' +
          '<button type="button" class="quick-chip" data-weekend="10">This weekend</button>' +
        '</div>' +
        '<input class="input" id="sched-date" type="datetime-local" required></div>' +
      '<div class="form-group"><label>' + svgIcon('clock') + ' How long?</label>' +
        '<div class="quick-chips" id="sched-durations">' +
          '<button type="button" class="quick-chip" data-duration="30">30 min</button>' +
          '<button type="button" class="quick-chip active" data-duration="60">60 min</button>' +
          '<button type="button" class="quick-chip" data-duration="90">90 min</button>' +
        '</div></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn-primary" id="sched-submit">' + svgIcon('calendar') + ' Create session</button></div>' +
    '</form>', { className: 'modal-form' }
  );

  var selectedUserId = opts.userId || null;
  var selectedName = opts.username || '';
  var duration = 60;
  var dateInput = overlay.querySelector('#sched-date');
  dateInput.value = toLocalInputValue(addHours(new Date(), 3));

  overlay.querySelector('[data-cancel]').addEventListener('click', closeModal);

  overlay.querySelectorAll('[data-duration]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      duration = parseInt(btn.getAttribute('data-duration'), 10);
      overlay.querySelectorAll('[data-duration]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

  overlay.querySelectorAll('[data-hours]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      dateInput.value = toLocalInputValue(addHours(new Date(), parseInt(btn.getAttribute('data-hours'), 10)));
      overlay.querySelectorAll('#sched-quick-dates .quick-chip').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });
  overlay.querySelectorAll('[data-tomorrow]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(parseInt(btn.getAttribute('data-tomorrow'), 10), 0, 0, 0);
      dateInput.value = toLocalInputValue(d);
      overlay.querySelectorAll('#sched-quick-dates .quick-chip').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });
  overlay.querySelectorAll('[data-weekend]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = new Date();
      var days = (6 - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + days);
      d.setHours(parseInt(btn.getAttribute('data-weekend'), 10), 0, 0, 0);
      dateInput.value = toLocalInputValue(d);
      overlay.querySelectorAll('#sched-quick-dates .quick-chip').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

  attachVoiceInput(overlay.querySelector('#sched-skill'), overlay.querySelector('#sched-skill-mic'));

  var personInput = overlay.querySelector('#sched-person');
  if (personInput) {
    attachVoiceInput(personInput, overlay.querySelector('#sched-person-mic'));
    var results = overlay.querySelector('#sched-person-results');
    var search = debounce(function () {
      var q = personInput.value.trim();
      if (q.length < 1) { results.innerHTML = ''; return; }
      API.searchUsers(q, function (err, users) {
        if (err || !users || !users.length) {
          results.innerHTML = '<p class="hint-text">No one found. Try another username.</p>';
          return;
        }
        results.innerHTML = users.map(function (u) {
          return '<button type="button" class="person-result" data-pick-user="' + escapeAttr(u.id) + '" data-pick-name="' + escapeAttr(u.username) + '">' +
            avatarHTML(u.username, u.avatar_url, 'avatar-xs') + '<span>' + escapeHtml(u.username) + '</span>' + svgIcon('plus') + '</button>';
        }).join('');
        results.querySelectorAll('[data-pick-user]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            selectedUserId = btn.getAttribute('data-pick-user');
            selectedName = btn.getAttribute('data-pick-name');
            results.innerHTML = '<div class="selected-person">' + avatarHTML(selectedName, '', 'avatar-xs') + '<span><strong>' + escapeHtml(selectedName) + '</strong><small>Selected</small></span>' + svgIcon('check') + '</div>';
            personInput.value = selectedName;
          });
        });
      });
    }, 260);
    personInput.addEventListener('input', search);
  }

  overlay.querySelector('#schedule-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var skill = overlay.querySelector('#sched-skill').value.trim();
    var description = overlay.querySelector('#sched-desc').value.trim();
    var when = dateInput.value;
    if (!selectedUserId) { showToast('Choose a person first.', 'error'); return; }
    if (!skill) { showToast('Add the skill you want to swap.', 'error'); return; }
    if (!when) { showToast('Choose a date and time.', 'error'); return; }
    var whenDate = new Date(when);
    if (isNaN(whenDate.getTime()) || whenDate.getTime() < Date.now() - 60000) {
      showToast('Please choose a time in the future.', 'error');
      return;
    }
    var submit = overlay.querySelector('#sched-submit');
    submit.disabled = true;
    submit.innerHTML = '<span class="spinner spinner-sm"></span> Creating…';
    API.createSession(selectedUserId, skill, description, whenDate.toISOString(), duration, function (err, result) {
      submit.disabled = false;
      submit.innerHTML = svgIcon('calendar') + ' Create session';
      if (err) { showToast(err.error || 'Could not create the session.', 'error'); return; }
      closeModal();
      showToast('Session planned. Waiting for a friendly yes.', 'success');
      if (opts.onCreated) opts.onCreated(result);
    });
  });
}

/* ── Message formatting ────────────────────────────────────── */

function formatMessageBody(body) {
  var text = String(body || '');
  if (text.indexOf('[VIDEO CALL]') === 0) {
    var link = text.replace('[VIDEO CALL]', '').trim();
    var safeLink = /^(https?:\/\/|\/|call\.html|[a-z0-9._~:/?#\[\]@!$&'()*+,;=%-]+$)/i.test(link) ? link : '';
    return '<span class="msg-call">📹 <a href="' + escapeAttr(safeLink) + '" target="_blank" rel="noopener">Join video call</a></span>';
  }
  if (text.indexOf('[PHONE CALL]') === 0) {
    var number = text.replace('[PHONE CALL]', '').trim();
    return '<span class="msg-call">📞 <a href="tel:' + escapeAttr(number) + '">Call ' + escapeHtml(number) + '</a></span>';
  }
  return escapeHtml(text);
}

/* ── Post interaction wiring ───────────────────────────────── */

function wireVoiceInputs(root) {
  (root || document).querySelectorAll('[data-voice-for]').forEach(function (btn) {
    if (btn.dataset.voiceReady) return;
    var input = document.getElementById(btn.getAttribute('data-voice-for'));
    if (!input) return;
    attachVoiceInput(input, btn);
    btn.dataset.voiceReady = '1';
  });
}

function loadPostComments(postId) {
  var list = document.getElementById('comments-list-' + postId);
  if (!list) return;
  list.innerHTML = '<div class="search-loading"><span class="spinner spinner-sm"></span> Loading comments…</div>';
  API.getComments(postId, function (err, comments) {
    if (!list.isConnected) return;
    if (err) {
      list.innerHTML = '<p class="hint-text">Could not load comments. Please try again.</p>';
      return;
    }
    if (!comments || !comments.length) {
      list.innerHTML = '<p class="hint-text">No comments yet. Say something kind.</p>';
      return;
    }
    list.innerHTML = comments.map(renderComment).join('');
  });
}

function adjustCommentCount(postId, delta) {
  var card = document.querySelector('[data-post-id="' + String(postId).replace(/"/g, '\\"') + '"]');
  if (!card) return;
  var count = card.querySelector('.comment-count');
  if (!count) return;
  var next = Math.max(0, (parseInt(count.textContent, 10) || 0) + delta);
  count.textContent = next;
}

function submitPostComment(postId) {
  var input = document.getElementById('comment-input-' + postId);
  if (!input) return;
  var body = input.value.trim();
  if (!body) {
    showToast('Write a comment first.', 'error');
    input.focus();
    return;
  }
  var btn = document.querySelector('[data-add-comment="' + String(postId).replace(/"/g, '\\"') + '"]');
  if (btn) btn.disabled = true;
  API.addComment(postId, body, function (err) {
    if (btn) btn.disabled = false;
    if (err) {
      showToast(err.error || 'Could not add your comment.', 'error');
      return;
    }
    input.value = '';
    adjustCommentCount(postId, 1);
    loadPostComments(postId);
    showToast('Comment added.', 'success');
  });
}

function initPostInteractions(root) {
  if (!root || root.dataset.postActions === '1') return;
  root.dataset.postActions = '1';
  wireVoiceInputs(root);

  root.addEventListener('click', function (e) {
    var like = e.target.closest('[data-like-post]');
    if (like) {
      var postId = like.getAttribute('data-like-post');
      like.disabled = true;
      API.toggleLike(postId, function (err, result) {
        like.disabled = false;
        if (err) {
          showToast(err.error || 'Could not update this like.', 'error');
          return;
        }
        like.classList.toggle('liked', !!result.liked);
        like.setAttribute('aria-pressed', result.liked ? 'true' : 'false');
        like.setAttribute('aria-label', result.liked ? 'Unlike this post' : 'Like this post');
        var count = like.querySelector('.like-count');
        if (count) count.textContent = Math.max(0, (parseInt(count.textContent, 10) || 0) + (result.liked ? 1 : -1));
      });
      return;
    }

    var toggle = e.target.closest('[data-toggle-comments]');
    if (toggle) {
      var toggleId = toggle.getAttribute('data-toggle-comments');
      var section = document.getElementById('comments-' + toggleId);
      if (!section) return;
      var opening = !section.classList.contains('open');
      section.classList.toggle('open', opening);
      toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (opening) loadPostComments(toggleId);
      return;
    }

    var add = e.target.closest('[data-add-comment]');
    if (add) {
      submitPostComment(add.getAttribute('data-add-comment'));
      return;
    }

    var deletePost = e.target.closest('[data-delete-post]');
    if (deletePost) {
      var card = deletePost.closest('.post-card');
      var deleteId = deletePost.getAttribute('data-delete-post');
      confirmAction({
        title: 'Delete this post?',
        message: 'It will disappear for everyone. This cannot be undone.',
        confirmLabel: 'Delete post',
        danger: true,
        icon: '🗑️',
        onConfirm: function () {
          API.deletePost(deleteId, function (err) {
            if (err) {
              showToast(err.error || 'Could not delete this post.', 'error');
              return;
            }
            if (card) {
              card.style.transition = 'opacity 0.2s, transform 0.2s';
              card.style.opacity = '0';
              card.style.transform = 'translateY(-8px)';
              setTimeout(function () { card.remove(); }, 210);
            }
            showToast('Post deleted.', 'success');
            root.dispatchEvent(new CustomEvent('post-deleted', { detail: { id: deleteId } }));
          });
        }
      });
      return;
    }

    var deleteComment = e.target.closest('[data-delete-comment]');
    if (deleteComment) {
      var commentEl = deleteComment.closest('.comment');
      var commentId = deleteComment.getAttribute('data-delete-comment');
      var parentCard = deleteComment.closest('.post-card');
      confirmAction({
        title: 'Delete this comment?',
        message: 'This cannot be undone.',
        confirmLabel: 'Delete',
        danger: true,
        icon: '🗑️',
        onConfirm: function () {
          API.deleteComment(commentId, function (err) {
            if (err) {
              showToast(err.error || 'Could not delete this comment.', 'error');
              return;
            }
            if (commentEl) commentEl.remove();
            if (parentCard) adjustCommentCount(parentCard.getAttribute('data-post-id'), -1);
            showToast('Comment deleted.', 'success');
          });
        }
      });
      return;
    }

    var voice = e.target.closest('[data-voice-for]');
    if (voice && !voice.dataset.voiceReady) wireVoiceInputs(root);
  });

  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    var input = e.target.closest('[id^="comment-input-"]');
    if (!input) return;
    e.preventDefault();
    submitPostComment(input.id.replace('comment-input-', ''));
  });
}

function openReviewModal(userId, username, onSaved) {
  var overlay = openModal(
    '<div class="modal-heading"><span class="eyebrow">' + svgIcon('star') + ' Trust grows here</span><h2>Review ' + escapeHtml(username) + '</h2><p>How was your skill swap?</p></div>' +
    '<form id="review-form">' +
      '<div class="rating-picker" role="radiogroup" aria-label="Rating">' +
        [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" class="rating-star" data-rating="' + n + '" role="radio" aria-checked="false" aria-label="' + n + ' stars">★</button>';
        }).join('') +
      '</div>' +
      '<div class="form-group"><label for="review-comment">' + svgIcon('message') + ' A few words <span class="label-optional">(optional)</span></label>' +
        '<textarea class="textarea" id="review-comment" rows="3" placeholder="What did you learn? What felt good?"></textarea></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + svgIcon('star') + ' Share review</button></div>' +
    '</form>', { className: 'modal-form' }
  );
  var rating = 0;
  overlay.querySelector('[data-cancel]').addEventListener('click', closeModal);
  overlay.querySelectorAll('[data-rating]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      rating = parseInt(btn.getAttribute('data-rating'), 10);
      overlay.querySelectorAll('[data-rating]').forEach(function (b) {
        var on = parseInt(b.getAttribute('data-rating'), 10) <= rating;
        b.classList.toggle('filled', on);
        b.setAttribute('aria-checked', parseInt(b.getAttribute('data-rating'), 10) === rating ? 'true' : 'false');
      });
    });
  });
  overlay.querySelector('#review-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!rating) { showToast('Choose a star rating first.', 'error'); return; }
    var comment = overlay.querySelector('#review-comment').value.trim();
    var submit = overlay.querySelector('[type="submit"]');
    submit.disabled = true;
    API.saveReview(userId, rating, comment, function (err) {
      submit.disabled = false;
      if (err) { showToast(err.error || 'Could not save review.', 'error'); return; }
      closeModal();
      showToast('Thank you for the review.', 'success');
      if (onSaved) onSaved();
    });
  });
}
