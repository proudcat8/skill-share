/* ─────────────────────────────────────────────────────────────
   Skill Swap — local demo data layer
   Used by "Explore the demo" and as an offline preview.
   ───────────────────────────────────────────────────────────── */

var LocalAPI = (function () {
  function get(key) {
    try {
      var value = JSON.parse(localStorage.getItem('ss_' + key));
      return Array.isArray(value) ? value : [];
    } catch (e) { return []; }
  }

  function set(key, value) {
    localStorage.setItem('ss_' + key, JSON.stringify(value));
  }

  function nextId(key) {
    var items = get(key);
    return items.length ? Math.max.apply(null, items.map(function (i) { return Number(i.id) || 0; })) + 1 : 1;
  }

  function now() { return new Date().toISOString(); }

  function hash(password) {
    var h = 0;
    for (var i = 0; i < password.length; i++) h = ((h << 5) - h + password.charCodeAt(i)) | 0;
    return 'h' + Math.abs(h).toString(36);
  }

  var session = null;
  function getSession() {
    if (session) return session;
    try { session = JSON.parse(localStorage.getItem('ss_session')); } catch (e) {}
    return session;
  }

  function userById(id) {
    return get('users').find(function (u) { return String(u.id) === String(id); }) || null;
  }

  function publicUser(user) {
    if (!user) return null;
    return {
      id: user.id,
      username: user.username,
      bio: user.bio || '',
      teach_skills: user.teach_skills || [],
      learn_skills: user.learn_skills || [],
      avatar_url: user.avatar_url || '',
      created_at: user.created_at
    };
  }

  function mapPost(post) {
    var author = userById(post.author_id);
    var likes = get('likes').filter(function (l) { return String(l.post_id) === String(post.id); });
    var comments = get('comments').filter(function (c) { return String(c.post_id) === String(post.id); });
    var me = getSession();
    return Object.assign({}, post, {
      author_name: author ? author.username : 'Someone',
      author_avatar: author ? author.avatar_url : '',
      like_count: likes.length,
      comments_count: comments.length,
      liked: !!me && likes.some(function (l) { return String(l.user_id) === String(me.id); })
    });
  }

  function readKey(convId) { return 'ss_read_' + convId; }
  function readAt(convId) {
    try { return localStorage.getItem(readKey(convId)) || ''; } catch (e) { return ''; }
  }
  function markRead(convId) {
    try { localStorage.setItem(readKey(convId), now()); } catch (e) {}
  }

  return {
    isDemo: true,

    signup: function (username, password, cb) {
      var users = get('users');
      username = String(username || '').trim();
      if (!username || !password) return cb({ error: 'Username and password required.' });
      if (username.length < 2 || username.length > 20) return cb({ error: 'Username must be 2–20 characters.' });
      if (!/^[a-zA-Z0-9_.-]+$/.test(username)) return cb({ error: 'Use letters, numbers, dots, dashes or underscores only.' });
      if (password.length < 6) return cb({ error: 'Password must be at least 6 characters.' });
      if (users.some(function (u) { return u.username.toLowerCase() === username.toLowerCase(); })) return cb({ error: 'That username is already taken.' });
      var id = nextId('users');
      users.push({ id: id, username: username, password_hash: hash(password), bio: '', teach_skills: [], learn_skills: [], avatar_url: '', created_at: now() });
      set('users', users);
      session = { id: id, username: username };
      localStorage.setItem('ss_session', JSON.stringify(session));
      cb(null, publicUser(userById(id)));
    },

    login: function (username, password, cb) {
      var user = get('users').find(function (u) { return u.username.toLowerCase() === String(username || '').trim().toLowerCase(); });
      if (!user || user.password_hash !== hash(password)) return cb({ error: 'Invalid username or password.' });
      session = { id: user.id, username: user.username };
      localStorage.setItem('ss_session', JSON.stringify(session));
      cb(null, publicUser(user));
    },

    logout: function (cb) {
      session = null;
      localStorage.removeItem('ss_session');
      cb(null, { ok: true });
    },

    me: function (cb) { cb(null, publicUser(userById(getSession() ? getSession().id : null))); },

    getUser: function (id, cb) {
      var user = userById(id);
      if (!user) return cb({ error: 'User not found.' });
      var posts = get('posts').filter(function (p) { return String(p.author_id) === String(id); })
        .map(mapPost).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
      cb(null, Object.assign(publicUser(user), { posts: posts }));
    },

    updateUser: function (id, data, cb) {
      var users = get('users');
      var index = users.findIndex(function (u) { return String(u.id) === String(id); });
      if (index === -1) return cb({ error: 'User not found.' });
      if (data.bio !== undefined) users[index].bio = String(data.bio || '').slice(0, 280);
      if (data.teach_skills !== undefined) users[index].teach_skills = data.teach_skills || [];
      if (data.learn_skills !== undefined) users[index].learn_skills = data.learn_skills || [];
      if (data.avatar_url !== undefined) users[index].avatar_url = data.avatar_url || '';
      set('users', users);
      cb(null, publicUser(users[index]));
    },

    searchUsers: function (query, cb) {
      var me = getSession();
      var q = String(query || '').toLowerCase();
      var results = get('users').filter(function (u) {
        return (!me || String(u.id) !== String(me.id)) && u.username.toLowerCase().indexOf(q) !== -1;
      }).slice(0, 10).map(function (u) { return { id: u.id, username: u.username, avatar_url: u.avatar_url || '', teach_skills: u.teach_skills || [], learn_skills: u.learn_skills || [] }; });
      cb(null, results);
    },

    getAllUsers: function (cb) {
      var me = getSession();
      cb(null, get('users').filter(function (u) { return !me || String(u.id) !== String(me.id); }).map(publicUser));
    },

    getMatches: function (cb) {
      var me = getSession();
      if (!me) return cb(null, []);
      var mine = userById(me.id);
      if (!mine) return cb(null, []);
      var matches = get('users').filter(function (u) { return String(u.id) !== String(me.id); }).map(function (u) {
        var canTeach = intersection(mine.teach_skills, u.learn_skills);
        var canLearn = intersection(mine.learn_skills, u.teach_skills);
        return { user: publicUser(u), canTeach: canTeach, canLearn: canLearn, score: canTeach.length + canLearn.length };
      }).filter(function (m) { return m.score > 0; })
        .sort(function (a, b) { return b.score - a.score || a.user.username.localeCompare(b.user.username); })
        .slice(0, 6);
      cb(null, matches);
    },

    getPosts: function (category, cb) {
      var posts = get('posts');
      if (category && category !== 'all') posts = posts.filter(function (p) { return p.category === category; });
      cb(null, posts.map(mapPost).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); }));
    },

    createPost: function (type, body, skillTag, category, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (!type || !body || !skillTag || !category) return cb({ error: 'Add a few details first.' });
      var posts = get('posts');
      var id = nextId('posts');
      posts.push({ id: id, author_id: me.id, type: type, body: body, skill_tag: skillTag, category: category, created_at: now() });
      set('posts', posts);
      cb(null, { id: id });
    },

    deletePost: function (postId, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      set('posts', get('posts').filter(function (p) { return !(String(p.id) === String(postId) && String(p.author_id) === String(me.id)); }));
      set('likes', get('likes').filter(function (l) { return String(l.post_id) !== String(postId); }));
      set('comments', get('comments').filter(function (c) { return String(c.post_id) !== String(postId); }));
      cb(null, { ok: true });
    },

    toggleLike: function (postId, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      var likes = get('likes');
      var index = likes.findIndex(function (l) { return String(l.user_id) === String(me.id) && String(l.post_id) === String(postId); });
      if (index !== -1) {
        likes.splice(index, 1);
        set('likes', likes);
        cb(null, { liked: false });
      } else {
        likes.push({ user_id: me.id, post_id: postId, created_at: now() });
        set('likes', likes);
        cb(null, { liked: true });
      }
    },

    getComments: function (postId, cb) {
      var comments = get('comments').filter(function (c) { return String(c.post_id) === String(postId); })
        .sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); })
        .map(function (c) {
          var author = userById(c.author_id);
          return Object.assign({}, c, {
            author_name: author ? author.username : 'Someone',
            author_avatar: author ? author.avatar_url : ''
          });
        });
      cb(null, comments);
    },

    addComment: function (postId, body, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (!body || !body.trim()) return cb({ error: 'Write a comment first.' });
      var comments = get('comments');
      var id = nextId('comments');
      comments.push({ id: id, author_id: me.id, post_id: postId, body: body.trim(), created_at: now() });
      set('comments', comments);
      cb(null, { id: id });
    },

    deleteComment: function (commentId, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      set('comments', get('comments').filter(function (c) { return !(String(c.id) === String(commentId) && String(c.author_id) === String(me.id)); }));
      cb(null, { ok: true });
    },

    getReviews: function (userId, cb) {
      var reviews = get('reviews').filter(function (r) { return String(r.reviewee_id) === String(userId); })
        .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); })
        .map(function (r) {
          var author = userById(r.reviewer_id);
          return Object.assign({}, r, {
            reviewer_name: author ? author.username : 'Someone',
            reviewer_avatar: author ? author.avatar_url : ''
          });
        });
      var average = reviews.length ? reviews.reduce(function (sum, r) { return sum + Number(r.rating || 0); }, 0) / reviews.length : 0;
      cb(null, { reviews: reviews, average: average, count: reviews.length });
    },

    saveReview: function (userId, rating, comment, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (String(me.id) === String(userId)) return cb({ error: 'You cannot review yourself.' });
      if (!rating || rating < 1 || rating > 5) return cb({ error: 'Choose a rating from 1 to 5.' });
      var reviews = get('reviews');
      var existing = reviews.find(function (r) { return String(r.reviewer_id) === String(me.id) && String(r.reviewee_id) === String(userId); });
      if (existing) {
        existing.rating = rating;
        existing.comment = String(comment || '').trim().slice(0, 500);
        existing.created_at = now();
      } else {
        reviews.push({ id: nextId('reviews'), reviewer_id: me.id, reviewee_id: userId, rating: rating, comment: String(comment || '').trim().slice(0, 500), created_at: now() });
      }
      set('reviews', reviews);
      cb(null, { ok: true });
    },

    getConversations: function (cb) {
      var me = getSession();
      if (!me) return cb(null, []);
      var conversations = get('conversations');
      var members = get('conv_members');
      var messages = get('messages');
      var mine = conversations.filter(function (c) {
        return members.some(function (m) { return String(m.conv_id) === String(c.id) && String(m.user_id) === String(me.id); });
      }).map(function (c) {
        var otherMember = members.find(function (m) { return String(m.conv_id) === String(c.id) && String(m.user_id) !== String(me.id); });
        var other = otherMember ? userById(otherMember.user_id) : null;
        var convMessages = messages.filter(function (m) { return String(m.conv_id) === String(c.id); }).sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); });
        var last = convMessages.length ? convMessages[convMessages.length - 1] : null;
        var read = readAt(c.id);
        var readTime = read ? new Date(read).getTime() : 0;
        var unread = convMessages.filter(function (m) {
          return String(m.sender_id) !== String(me.id) && new Date(m.created_at).getTime() > readTime;
        }).length;
        return {
          id: c.id,
          other_id: other ? other.id : '',
          other_name: other ? other.username : 'Member',
          other_avatar: other ? other.avatar_url : '',
          last_message: last ? last.body : null,
          last_message_at: last ? last.created_at : null,
          unread: unread
        };
      }).sort(function (a, b) {
        if (!a.last_message_at) return 1;
        if (!b.last_message_at) return -1;
        return String(b.last_message_at).localeCompare(String(a.last_message_at));
      });
      cb(null, mine);
    },

    createConversation: function (userId, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (String(userId) === String(me.id)) return cb({ error: 'You cannot message yourself.' });
      var conversations = get('conversations');
      var members = get('conv_members');
      var existing = conversations.find(function (c) {
        var m1 = members.some(function (m) { return String(m.conv_id) === String(c.id) && String(m.user_id) === String(me.id); });
        var m2 = members.some(function (m) { return String(m.conv_id) === String(c.id) && String(m.user_id) === String(userId); });
        return m1 && m2;
      });
      if (existing) return cb(null, { id: existing.id });
      var id = nextId('conversations');
      conversations.push({ id: id, created_at: now() });
      members.push({ conv_id: id, user_id: me.id });
      members.push({ conv_id: id, user_id: userId });
      set('conversations', conversations);
      set('conv_members', members);
      cb(null, { id: id });
    },

    getMessages: function (convId, after, cb) {
      var messages = get('messages').filter(function (m) { return String(m.conv_id) === String(convId); });
      if (after) messages = messages.filter(function (m) { return String(m.created_at) > String(after); });
      messages = messages.sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); }).map(function (m) {
        var sender = userById(m.sender_id);
        return Object.assign({}, m, {
          sender_name: sender ? sender.username : 'Member',
          sender_avatar: sender ? sender.avatar_url : ''
        });
      });
      cb(null, messages);
    },

    sendMessage: function (convId, body, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (!body || !body.trim()) return cb({ error: 'Write a message first.' });
      var messages = get('messages');
      var id = nextId('messages');
      messages.push({ id: id, conv_id: convId, sender_id: me.id, body: body.trim(), created_at: now() });
      set('messages', messages);
      cb(null, { id: id });
    },

    markRead: function (convId) { markRead(convId); },

    getSessions: function (cb) {
      var me = getSession();
      if (!me) return cb(null, []);
      var sessions = get('sessions').filter(function (s) { return String(s.organizer_id) === String(me.id) || String(s.participant_id) === String(me.id); });
      sessions = sessions.map(function (s) {
        var org = userById(s.organizer_id);
        var part = userById(s.participant_id);
        return Object.assign({}, s, {
          organizer_name: org ? org.username : 'Member',
          organizer_avatar: org ? org.avatar_url : '',
          participant_name: part ? part.username : 'Member',
          participant_avatar: part ? part.avatar_url : ''
        });
      }).sort(function (a, b) { return String(a.scheduled_at).localeCompare(String(b.scheduled_at)); });
      cb(null, sessions);
    },

    createSession: function (participantId, skillTag, description, scheduledAt, duration, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (!participantId || !skillTag || !scheduledAt) return cb({ error: 'Choose a person, a skill and a time.' });
      if (String(participantId) === String(me.id)) return cb({ error: 'Choose someone else to swap with.' });
      var sessions = get('sessions');
      var id = nextId('sessions');
      sessions.push({
        id: id, organizer_id: me.id, participant_id: participantId, skill_tag: skillTag,
        description: description || '', scheduled_at: scheduledAt, duration: duration || 60,
        status: 'pending', created_at: now()
      });
      set('sessions', sessions);
      cb(null, { id: id });
    },

    updateSession: function (sessionId, status, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      if (['accepted', 'declined', 'cancelled'].indexOf(status) === -1) return cb({ error: 'Invalid session status.' });
      var sessions = get('sessions');
      var session = sessions.find(function (s) { return String(s.id) === String(sessionId); });
      if (!session) return cb({ error: 'Session not found.' });
      if (String(session.organizer_id) !== String(me.id) && String(session.participant_id) !== String(me.id)) return cb({ error: 'Not authorized.' });
      session.status = status;
      set('sessions', sessions);
      cb(null, session);
    },

    deleteSession: function (sessionId, cb) {
      var me = getSession();
      if (!me) return cb({ error: 'Please sign in first.' });
      var sessions = get('sessions');
      var session = sessions.find(function (s) { return String(s.id) === String(sessionId); });
      if (!session) return cb({ error: 'Session not found.' });
      if (String(session.organizer_id) !== String(me.id) && String(session.participant_id) !== String(me.id)) return cb({ error: 'Not authorized.' });
      set('sessions', sessions.filter(function (s) { return String(s.id) !== String(sessionId); }));
      cb(null, { ok: true });
    }
  };
})();

window.LocalAPI = LocalAPI;
