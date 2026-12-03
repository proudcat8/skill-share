/* ─────────────────────────────────────────────────────────────
   Skill Swap — Supabase data layer
   Callback-style on the outside, promise-based on the inside.
   ───────────────────────────────────────────────────────────── */

var CloudAPI = (function () {
  var SUPABASE_URL = 'https://vpyyyzmouhfzgxkwagta.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZweXl5em1vdWhmemd4a3dhZ3RhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY5Nzg4OTQsImV4cCI6MjEwMjU1NDg5NH0._4qqxSJhgkxnUSM2AEhBInuBf7awzuFb6NxiWpTng8M';
  var PROFILE_FIELDS = 'id, username, bio, teach_skills, learn_skills, avatar_url, created_at';
  var client = null;

  function sb() {
    if (!client) {
      if (!window.supabase || !window.supabase.createClient) {
        throw new Error('The cloud connection did not load. Check your internet connection.');
      }
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    }
    return client;
  }

  function safeArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === 'string') {
      try {
        var parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch (e) {}
      return value ? [value] : [];
    }
    return [];
  }

  function normalizeUser(user) {
    if (!user) return null;
    return Object.assign({}, user, {
      teach_skills: safeArray(user.teach_skills),
      learn_skills: safeArray(user.learn_skills)
    });
  }

  function errorMessage(err, fallback) {
    if (!err) return fallback || 'Something went wrong.';
    var message = err.message || err.error_description || err.error || err.details || fallback || 'Something went wrong.';
    if (err.code === '42501' || /row-level security|permission denied/i.test(String(message))) {
      return 'This action needs a database permission. Please run the latest supabase-schema.sql in Supabase.';
    }
    if (err.code === '42P01' || /relation .* does not exist/i.test(String(message))) {
      return 'A new database table is missing. Please run the latest supabase-schema.sql in Supabase.';
    }
    return message;
  }

  function fail(cb, err, fallback) {
    cb({ error: errorMessage(err, fallback) });
  }

  function authEmail(username) {
    return String(username || '').trim().toLowerCase() + '@skillswap.local';
  }

  function validateUsername(username) {
    if (!username) return 'Choose a username.';
    if (username.length < 2 || username.length > 20) return 'Username must be 2–20 characters.';
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) return 'Use letters, numbers, dots, dashes or underscores only.';
    return null;
  }

  function validatePassword(password) {
    if (!password) return 'Choose a password.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  }

  async function currentSession() {
    var res = await sb().auth.getSession();
    if (res.error) throw res.error;
    return res.data ? res.data.session : null;
  }

  async function fetchProfile(id) {
    var res = await sb().from('users').select(PROFILE_FIELDS).eq('id', id).maybeSingle();
    if (res.error) throw res.error;
    return normalizeUser(res.data);
  }

  async function ensureProfile(session, usernameHint) {
    if (!session || !session.user) return null;
    var existing = await fetchProfile(session.user.id);
    if (existing) return existing;
    var meta = session.user.user_metadata || {};
    var username = usernameHint || meta.username || 'member';
    var res = await sb().from('users').insert({
      id: session.user.id,
      username: username,
      password_hash: 'supabase-auth',
      bio: '',
      teach_skills: [],
      learn_skills: [],
      avatar_url: ''
    }).select(PROFILE_FIELDS).single();
    if (res.error) throw res.error;
    return normalizeUser(res.data);
  }

  async function myId() {
    var session = await currentSession();
    return session && session.user ? session.user.id : null;
  }

  async function fetchUsersByIds(ids) {
    var unique = Array.from(new Set((ids || []).filter(Boolean)));
    if (!unique.length) return [];
    var res = await sb().from('users').select('id, username, avatar_url').in('id', unique);
    if (res.error) throw res.error;
    return res.data || [];
  }

  function mapById(rows) {
    var map = {};
    (rows || []).forEach(function (row) { map[row.id] = row; });
    return map;
  }

  function isMissingTable(err) {
    return err && (err.code === '42P01' || /relation .* does not exist/i.test(String(err.message || '')));
  }

  function readKey(convId) { return 'ss_read_' + convId; }

  function readAt(convId) {
    try { return localStorage.getItem(readKey(convId)) || ''; } catch (e) { return ''; }
  }

  function markRead(convId) {
    try { localStorage.setItem(readKey(convId), new Date().toISOString()); } catch (e) {}
  }

  return {
    /* ── Auth ─────────────────────────────────────────────── */

    signup: async function (username, password, cb) {
      username = String(username || '').trim();
      var usernameError = validateUsername(username);
      if (usernameError) return cb({ error: usernameError });
      var passwordError = validatePassword(password);
      if (passwordError) return cb({ error: passwordError });
      try {
        var db = sb();
        var existing = await db.from('users').select('id').ilike('username', username).limit(1);
        if (existing.error) throw existing.error;
        if (existing.data && existing.data.length) return cb({ error: 'That username is already taken.' });

        var res = await db.auth.signUp({
          email: authEmail(username),
          password: password,
          options: { data: { username: username } }
        });
        if (res.error) throw res.error;
        var user = res.data.user;
        if (!user) throw new Error('Could not create your account.');

        if (!res.data.session) {
          var signIn = await db.auth.signInWithPassword({ email: authEmail(username), password: password });
          if (signIn.error) {
            return cb({ error: 'Account created, but email confirmation is switched on. In Supabase, turn off “Confirm email”, then sign in.' });
          }
        }

        var profile = await db.from('users').insert({
          id: user.id,
          username: username,
          password_hash: 'supabase-auth',
          bio: '',
          teach_skills: [],
          learn_skills: [],
          avatar_url: ''
        }).select(PROFILE_FIELDS).single();
        if (profile.error) {
          await db.auth.signOut();
          throw profile.error;
        }
        cb(null, normalizeUser(profile.data));
      } catch (err) {
        fail(cb, err, 'Could not create your account.');
      }
    },

    login: async function (username, password, cb) {
      username = String(username || '').trim();
      if (!username || !password) return cb({ error: 'Enter your username and password.' });
      try {
        var db = sb();
        var res = await db.auth.signInWithPassword({ email: authEmail(username), password: password });
        if (res.error) return cb({ error: 'Invalid username or password.' });
        var profile = await ensureProfile(res.data.session, username);
        if (!profile) throw new Error('Could not load your profile.');
        cb(null, profile);
      } catch (err) {
        fail(cb, err, 'Could not sign in.');
      }
    },

    logout: async function (cb) {
      try {
        await sb().auth.signOut();
        cb(null, { ok: true });
      } catch (err) {
        fail(cb, err, 'Could not sign out.');
      }
    },

    me: async function (cb) {
      try {
        var session = await currentSession();
        if (!session) return cb(null, null);
        var profile = await ensureProfile(session);
        cb(null, profile);
      } catch (err) {
        // A missing profile should not lock someone out of the shell.
        try {
          var session = await currentSession();
          if (session && session.user) {
            var meta = session.user.user_metadata || {};
            return cb(null, normalizeUser({
              id: session.user.id,
              username: meta.username || 'member',
              bio: '',
              teach_skills: [],
              learn_skills: [],
              avatar_url: '',
              created_at: new Date().toISOString()
            }));
          }
        } catch (e) {}
        cb(null, null);
      }
    },

    /* ── People ───────────────────────────────────────────── */

    getUser: async function (id, cb) {
      try {
        var profile = await fetchProfile(id);
        if (!profile) return cb({ error: 'User not found.' });
        var db = sb();
        var postsRes = await db.from('posts').select('*').eq('author_id', id).order('created_at', { ascending: false });
        if (postsRes.error) throw postsRes.error;
        var posts = postsRes.data || [];
        var postIds = posts.map(function (p) { return p.id; });
        var likes = [], comments = [];
        if (postIds.length) {
          var results = await Promise.all([
            db.from('likes').select('post_id, user_id').in('post_id', postIds),
            db.from('comments').select('post_id').in('post_id', postIds)
          ]);
          if (results[0].error) throw results[0].error;
          if (results[1].error) throw results[1].error;
          likes = results[0].data || [];
          comments = results[1].data || [];
        }
        var uid = await myId();
        var likeCounts = {};
        var likedByMe = {};
        likes.forEach(function (l) {
          likeCounts[l.post_id] = (likeCounts[l.post_id] || 0) + 1;
          if (l.user_id === uid) likedByMe[l.post_id] = true;
        });
        var commentCounts = {};
        comments.forEach(function (c) { commentCounts[c.post_id] = (commentCounts[c.post_id] || 0) + 1; });
        profile.posts = posts.map(function (p) {
          return Object.assign({}, p, {
            author_name: profile.username,
            author_avatar: profile.avatar_url,
            like_count: likeCounts[p.id] || 0,
            comments_count: commentCounts[p.id] || 0,
            liked: !!likedByMe[p.id]
          });
        });
        cb(null, profile);
      } catch (err) {
        fail(cb, err, 'Could not load this profile.');
      }
    },

    updateUser: async function (id, data, cb) {
      try {
        var update = {};
        if (data.bio !== undefined) update.bio = String(data.bio || '').slice(0, 280);
        if (data.teach_skills !== undefined) update.teach_skills = safeArray(data.teach_skills);
        if (data.learn_skills !== undefined) update.learn_skills = safeArray(data.learn_skills);
        if (data.avatar_url !== undefined) update.avatar_url = String(data.avatar_url || '').slice(0, 120);
        if (!Object.keys(update).length) return cb({ error: 'Nothing to update.' });
        var res = await sb().from('users').update(update).eq('id', id).select(PROFILE_FIELDS).single();
        if (res.error) throw res.error;
        cb(null, normalizeUser(res.data));
      } catch (err) {
        fail(cb, err, 'Could not save your profile.');
      }
    },

    searchUsers: async function (query, cb) {
      try {
        var uid = await myId();
        var res = await sb().from('users')
          .select('id, username, avatar_url, teach_skills, learn_skills')
          .ilike('username', '%' + String(query || '').trim() + '%')
          .neq('id', uid || '00000000-0000-0000-0000-000000000000')
          .limit(10);
        if (res.error) throw res.error;
        cb(null, res.data || []);
      } catch (err) {
        fail(cb, err, 'Could not search people.');
      }
    },

    getAllUsers: async function (cb) {
      try {
        var uid = await myId();
        var res = await sb().from('users').select(PROFILE_FIELDS).limit(200);
        if (res.error) throw res.error;
        var users = (res.data || []).map(normalizeUser).filter(function (u) { return u.id !== uid; });
        cb(null, users);
      } catch (err) {
        fail(cb, err, 'Could not load the community.');
      }
    },

    getMatches: async function (cb) {
      try {
        var uid = await myId();
        if (!uid) return cb(null, []);
        var me = await fetchProfile(uid);
        if (!me) return cb(null, []);
        var res = await sb().from('users').select(PROFILE_FIELDS).limit(200);
        if (res.error) throw res.error;
        var users = (res.data || []).map(normalizeUser).filter(function (u) { return u.id !== uid; });
        var matches = users.map(function (user) {
          var canTeach = intersection(me.teach_skills, user.learn_skills);
          var canLearn = intersection(me.learn_skills, user.teach_skills);
          return { user: user, canTeach: canTeach, canLearn: canLearn, score: canTeach.length + canLearn.length };
        }).filter(function (m) { return m.score > 0; })
          .sort(function (a, b) { return b.score - a.score || a.user.username.localeCompare(b.user.username); })
          .slice(0, 6);
        cb(null, matches);
      } catch (err) {
        fail(cb, err, 'Could not find matches.');
      }
    },

    /* ── Posts ────────────────────────────────────────────── */

    getPosts: async function (category, cb) {
      try {
        var db = sb();
        var query = db.from('posts').select('*').order('created_at', { ascending: false });
        if (category && category !== 'all') query = query.eq('category', category);
        var res = await query;
        if (res.error) throw res.error;
        var posts = res.data || [];
        var postIds = posts.map(function (p) { return p.id; });
        var authorIds = posts.map(function (p) { return p.author_id; });
        var authors = await fetchUsersByIds(authorIds);
        var authorMap = mapById(authors);
        var likes = [], comments = [];
        if (postIds.length) {
          var results = await Promise.all([
            db.from('likes').select('post_id, user_id').in('post_id', postIds),
            db.from('comments').select('post_id').in('post_id', postIds)
          ]);
          if (results[0].error) throw results[0].error;
          if (results[1].error) throw results[1].error;
          likes = results[0].data || [];
          comments = results[1].data || [];
        }
        var uid = await myId();
        var likeCounts = {};
        var likedByMe = {};
        likes.forEach(function (l) {
          likeCounts[l.post_id] = (likeCounts[l.post_id] || 0) + 1;
          if (l.user_id === uid) likedByMe[l.post_id] = true;
        });
        var commentCounts = {};
        comments.forEach(function (c) { commentCounts[c.post_id] = (commentCounts[c.post_id] || 0) + 1; });
        cb(null, posts.map(function (p) {
          var author = authorMap[p.author_id] || {};
          return Object.assign({}, p, {
            author_name: author.username || 'Someone',
            author_avatar: author.avatar_url || '',
            like_count: likeCounts[p.id] || 0,
            comments_count: commentCounts[p.id] || 0,
            liked: !!likedByMe[p.id]
          });
        }));
      } catch (err) {
        fail(cb, err, 'Could not load the feed.');
      }
    },

    createPost: async function (type, body, skillTag, category, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (!type || !body || !skillTag || !category) return cb({ error: 'Add a few details first.' });
        var res = await sb().from('posts').insert({
          author_id: uid,
          type: type,
          body: String(body).trim().slice(0, 1200),
          skill_tag: String(skillTag).trim().slice(0, 80),
          category: category
        }).select('id').single();
        if (res.error) throw res.error;
        cb(null, { id: res.data.id });
      } catch (err) {
        fail(cb, err, 'Could not share your post.');
      }
    },

    deletePost: async function (postId, cb) {
      try {
        var res = await sb().from('posts').delete().eq('id', postId);
        if (res.error) throw res.error;
        cb(null, { ok: true });
      } catch (err) {
        fail(cb, err, 'Could not delete this post.');
      }
    },

    toggleLike: async function (postId, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        var db = sb();
        var existing = await db.from('likes').select('id').eq('user_id', uid).eq('post_id', postId).maybeSingle();
        if (existing.error) throw existing.error;
        if (existing.data) {
          var del = await db.from('likes').delete().eq('id', existing.data.id);
          if (del.error) throw del.error;
          return cb(null, { liked: false });
        }
        var ins = await db.from('likes').insert({ user_id: uid, post_id: postId });
        if (ins.error) {
          if (ins.error.code === '23505') return cb(null, { liked: true });
          throw ins.error;
        }
        cb(null, { liked: true });
      } catch (err) {
        fail(cb, err, 'Could not update this like.');
      }
    },

    getComments: async function (postId, cb) {
      try {
        var res = await sb().from('comments').select('*').eq('post_id', postId).order('created_at', { ascending: true });
        if (res.error) throw res.error;
        var comments = res.data || [];
        var authors = await fetchUsersByIds(comments.map(function (c) { return c.author_id; }));
        var map = mapById(authors);
        cb(null, comments.map(function (c) {
          var author = map[c.author_id] || {};
          return Object.assign({}, c, {
            author_name: author.username || 'Someone',
            author_avatar: author.avatar_url || ''
          });
        }));
      } catch (err) {
        fail(cb, err, 'Could not load comments.');
      }
    },

    addComment: async function (postId, body, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (!body || !body.trim()) return cb({ error: 'Write a comment first.' });
        var res = await sb().from('comments').insert({
          author_id: uid,
          post_id: postId,
          body: String(body).trim().slice(0, 500)
        }).select('id').single();
        if (res.error) throw res.error;
        cb(null, { id: res.data.id });
      } catch (err) {
        fail(cb, err, 'Could not add your comment.');
      }
    },

    deleteComment: async function (commentId, cb) {
      try {
        var res = await sb().from('comments').delete().eq('id', commentId);
        if (res.error) throw res.error;
        cb(null, { ok: true });
      } catch (err) {
        fail(cb, err, 'Could not delete this comment.');
      }
    },

    /* ── Reviews ──────────────────────────────────────────── */

    getReviews: async function (userId, cb) {
      try {
        var res = await sb().from('reviews').select('*').eq('reviewee_id', userId).order('created_at', { ascending: false }).limit(30);
        if (res.error) {
          if (isMissingTable(res.error)) return cb(null, { reviews: [], average: 0, count: 0 });
          throw res.error;
        }
        var reviews = res.data || [];
        var authors = await fetchUsersByIds(reviews.map(function (r) { return r.reviewer_id; }));
        var map = mapById(authors);
        reviews = reviews.map(function (r) {
          var author = map[r.reviewer_id] || {};
          return Object.assign({}, r, {
            reviewer_name: author.username || 'Someone',
            reviewer_avatar: author.avatar_url || ''
          });
        });
        var average = reviews.length ? reviews.reduce(function (sum, r) { return sum + Number(r.rating || 0); }, 0) / reviews.length : 0;
        cb(null, { reviews: reviews, average: average, count: reviews.length });
      } catch (err) {
        if (isMissingTable(err)) return cb(null, { reviews: [], average: 0, count: 0 });
        fail(cb, err, 'Could not load reviews.');
      }
    },

    saveReview: async function (userId, rating, comment, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (uid === userId) return cb({ error: 'You cannot review yourself.' });
        if (!rating || rating < 1 || rating > 5) return cb({ error: 'Choose a rating from 1 to 5.' });
        var res = await sb().from('reviews').upsert({
          reviewer_id: uid,
          reviewee_id: userId,
          rating: rating,
          comment: String(comment || '').trim().slice(0, 500)
        }, { onConflict: 'reviewer_id,reviewee_id' }).select('id').single();
        if (res.error) throw res.error;
        cb(null, { id: res.data.id });
      } catch (err) {
        fail(cb, err, 'Could not save your review.');
      }
    },

    /* ── Conversations & messages ─────────────────────────── */

    getConversations: async function (cb) {
      try {
        var uid = await myId();
        if (!uid) return cb(null, []);
        var db = sb();
        var mineRes = await db.from('conversation_members').select('conversation_id').eq('user_id', uid);
        if (mineRes.error) throw mineRes.error;
        var convIds = Array.from(new Set((mineRes.data || []).map(function (m) { return m.conversation_id; })));
        if (!convIds.length) return cb(null, []);
        var results = await Promise.all([
          db.from('conversation_members').select('conversation_id, user_id').in('conversation_id', convIds),
          db.from('messages').select('*').in('conversation_id', convIds).order('created_at', { ascending: true })
        ]);
        if (results[0].error) throw results[0].error;
        if (results[1].error) throw results[1].error;
        var members = results[0].data || [];
        var messages = results[1].data || [];
        var otherIds = members.filter(function (m) { return m.user_id !== uid; }).map(function (m) { return m.user_id; });
        var users = await fetchUsersByIds(otherIds);
        var userMap = mapById(users);
        var membersByConv = {};
        members.forEach(function (m) {
          if (!membersByConv[m.conversation_id]) membersByConv[m.conversation_id] = [];
          membersByConv[m.conversation_id].push(m);
        });
        var messagesByConv = {};
        messages.forEach(function (m) {
          if (!messagesByConv[m.conversation_id]) messagesByConv[m.conversation_id] = [];
          messagesByConv[m.conversation_id].push(m);
        });
        var conversations = convIds.map(function (convId) {
          var other = (membersByConv[convId] || []).find(function (m) { return m.user_id !== uid; });
          var otherUser = other ? userMap[other.user_id] || {} : {};
          var convMessages = messagesByConv[convId] || [];
          var last = convMessages.length ? convMessages[convMessages.length - 1] : null;
          var read = readAt(convId);
          var readTime = read ? new Date(read).getTime() : 0;
          var unread = convMessages.filter(function (m) {
            return m.sender_id !== uid && new Date(m.created_at).getTime() > readTime;
          }).length;
          return {
            id: convId,
            other_id: otherUser.id || (other ? other.user_id : ''),
            other_name: otherUser.username || 'Member',
            other_avatar: otherUser.avatar_url || '',
            last_message: last ? last.body : null,
            last_message_at: last ? last.created_at : null,
            unread: unread
          };
        }).sort(function (a, b) {
          if (!a.last_message_at) return 1;
          if (!b.last_message_at) return -1;
          return new Date(b.last_message_at) - new Date(a.last_message_at);
        });
        cb(null, conversations);
      } catch (err) {
        fail(cb, err, 'Could not load conversations.');
      }
    },

    createConversation: async function (userId, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (uid === userId) return cb({ error: 'You cannot message yourself.' });
        var db = sb();
        // Preferred: a security-definer function keeps membership creation atomic.
        var rpc = await db.rpc('create_conversation', { other_user: userId });
        if (!rpc.error && rpc.data) return cb(null, { id: rpc.data });

        // Fallback for projects that have not run the latest SQL yet.
        var myConvs = await db.from('conversation_members').select('conversation_id').eq('user_id', uid);
        if (myConvs.error) throw myConvs.error;
        var theirConvs = await db.from('conversation_members').select('conversation_id').eq('user_id', userId);
        if (theirConvs.error) throw theirConvs.error;
        var mine = new Set((myConvs.data || []).map(function (m) { return m.conversation_id; }));
        var existing = (theirConvs.data || []).find(function (m) { return mine.has(m.conversation_id); });
        if (existing) return cb(null, { id: existing.conversation_id });

        var convId = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
        var conv = await db.from('conversations').insert({ id: convId });
        if (conv.error) throw conv.error;
        var first = await db.from('conversation_members').insert({ conversation_id: convId, user_id: uid });
        if (first.error) throw first.error;
        var second = await db.from('conversation_members').insert({ conversation_id: convId, user_id: userId });
        if (second.error) {
          await db.from('conversations').delete().eq('id', convId);
          throw new Error('Messaging needs the latest database update. Please run supabase-schema.sql in Supabase.');
        }
        cb(null, { id: convId });
      } catch (err) {
        fail(cb, err, 'Could not start this conversation.');
      }
    },

    getMessages: async function (convId, after, cb) {
      try {
        var query = sb().from('messages').select('*').eq('conversation_id', convId).order('created_at', { ascending: true });
        if (after) query = query.gt('created_at', after);
        var res = await query;
        if (res.error) throw res.error;
        var messages = res.data || [];
        var senders = await fetchUsersByIds(messages.map(function (m) { return m.sender_id; }));
        var map = mapById(senders);
        cb(null, messages.map(function (m) {
          var sender = map[m.sender_id] || {};
          return Object.assign({}, m, {
            sender_name: sender.username || 'Member',
            sender_avatar: sender.avatar_url || ''
          });
        }));
      } catch (err) {
        fail(cb, err, 'Could not load messages.');
      }
    },

    sendMessage: async function (convId, body, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (!body || !body.trim()) return cb({ error: 'Write a message first.' });
        var res = await sb().from('messages').insert({
          conversation_id: convId,
          sender_id: uid,
          body: String(body).trim().slice(0, 1000)
        }).select('*').single();
        if (res.error) throw res.error;
        cb(null, res.data);
      } catch (err) {
        fail(cb, err, 'Could not send your message.');
      }
    },

    markRead: function (convId) { markRead(convId); },

    /* ── Sessions ─────────────────────────────────────────── */

    getSessions: async function (cb) {
      try {
        var uid = await myId();
        if (!uid) return cb(null, []);
        var res = await sb().from('sessions').select('*')
          .or('organizer_id.eq.' + uid + ',participant_id.eq.' + uid)
          .order('scheduled_at', { ascending: true });
        if (res.error) throw res.error;
        var sessions = res.data || [];
        var people = await fetchUsersByIds(sessions.map(function (s) { return s.organizer_id; }).concat(sessions.map(function (s) { return s.participant_id; })));
        var map = mapById(people);
        cb(null, sessions.map(function (s) {
          var org = map[s.organizer_id] || {};
          var part = map[s.participant_id] || {};
          return Object.assign({}, s, {
            organizer_name: org.username || 'Member',
            organizer_avatar: org.avatar_url || '',
            participant_name: part.username || 'Member',
            participant_avatar: part.avatar_url || ''
          });
        }));
      } catch (err) {
        fail(cb, err, 'Could not load your sessions.');
      }
    },

    createSession: async function (participantId, skillTag, description, scheduledAt, duration, cb) {
      try {
        var uid = await myId();
        if (!uid) return cb({ error: 'Please sign in first.' });
        if (!participantId || !skillTag || !scheduledAt) return cb({ error: 'Choose a person, a skill and a time.' });
        if (participantId === uid) return cb({ error: 'Choose someone else to swap with.' });
        var res = await sb().from('sessions').insert({
          organizer_id: uid,
          participant_id: participantId,
          skill_tag: String(skillTag).trim().slice(0, 80),
          description: String(description || '').trim().slice(0, 500),
          scheduled_at: scheduledAt,
          duration: duration || 60,
          status: 'pending'
        }).select('*').single();
        if (res.error) throw res.error;
        cb(null, res.data);
      } catch (err) {
        fail(cb, err, 'Could not create this session.');
      }
    },

    updateSession: async function (sessionId, status, cb) {
      try {
        if (['accepted', 'declined', 'cancelled'].indexOf(status) === -1) return cb({ error: 'Invalid session status.' });
        var res = await sb().from('sessions').update({ status: status }).eq('id', sessionId).select('*').single();
        if (res.error) throw res.error;
        cb(null, res.data);
      } catch (err) {
        fail(cb, err, 'Could not update this session.');
      }
    },

    deleteSession: async function (sessionId, cb) {
      try {
        var res = await sb().from('sessions').delete().eq('id', sessionId);
        if (res.error) throw res.error;
        cb(null, { ok: true });
      } catch (err) {
        fail(cb, err, 'Could not cancel this session.');
      }
    }
  };
})();

window.CloudAPI = CloudAPI;
