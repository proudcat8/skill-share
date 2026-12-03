/* ─────────────────────────────────────────────────────────────
   Skill Swap — API selector + demo world
   ───────────────────────────────────────────────────────────── */

(function () {
  var DEMO_VERSION = '3';
  var demo = false;
  try { demo = localStorage.getItem('ss_demo') === '1'; } catch (e) {}
  var hasCloud = !!(window.supabase && window.supabase.createClient);

  function isoHoursAgo(hours) {
    return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  }

  function isoInDays(days, hour) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    if (hour !== undefined) d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  }

  function seedDemo() {
    var seeded;
    try { seeded = localStorage.getItem('ss_demo_seed'); } catch (e) { seeded = null; }
    if (seeded === DEMO_VERSION) return;

    var users = [
      {
        id: 1, username: 'aaditya', password_hash: 'demo',
        bio: 'Designer by day, home cook by night. Learning Spanish one phrase at a time.',
        teach_skills: ['UI design', 'Poster design', 'Home cooking'],
        learn_skills: ['Spanish', 'Guitar', 'Bread baking'],
        avatar_url: '🦊', created_at: isoHoursAgo(24 * 40)
      },
      {
        id: 2, username: 'maria', password_hash: 'demo',
        bio: 'Nonna from Bologna. I make pasta by feel, not by recipe. Happy to teach you both.',
        teach_skills: ['Fresh pasta', 'Ragu', 'Italian cooking'],
        learn_skills: ['Social media', 'Phone photography', 'English conversation'],
        avatar_url: '🌻', created_at: isoHoursAgo(24 * 120)
      },
      {
        id: 3, username: 'kenji', password_hash: 'demo',
        bio: 'Street photographer in Tokyo. I teach people to see light before they lift the camera.',
        teach_skills: ['Street photography', 'Lightroom', 'Japanese'],
        learn_skills: ['Cooking', 'Spanish', 'Fitness'],
        avatar_url: '🦉', created_at: isoHoursAgo(24 * 90)
      },
      {
        id: 4, username: 'amara', password_hash: 'demo',
        bio: 'I help friends make sense of money without the jargon or the shame.',
        teach_skills: ['Budgeting', 'Saving habits', 'Excel basics'],
        learn_skills: ['Yoga', 'Public speaking', 'Baking'],
        avatar_url: '🐝', created_at: isoHoursAgo(24 * 70)
      },
      {
        id: 5, username: 'lucia', password_hash: 'demo',
        bio: 'Spanish teacher and salsa beginner. Let us swap languages and stories.',
        teach_skills: ['Spanish', 'Salsa', 'Conversation practice'],
        learn_skills: ['UI design', 'English', 'Photography'],
        avatar_url: '🦋', created_at: isoHoursAgo(24 * 55)
      },
      {
        id: 6, username: 'noah', password_hash: 'demo',
        bio: 'Guitar teacher, bread baker, and a genuinely terrible gardener.',
        teach_skills: ['Guitar', 'Songwriting', 'Bread baking'],
        learn_skills: ['Gardening', 'Spanish', 'Cooking'],
        avatar_url: '🎸', created_at: isoHoursAgo(24 * 33)
      },
      {
        id: 7, username: 'priya', password_hash: 'demo',
        bio: 'Yoga and breathwork for busy people. Ten minutes is enough to begin.',
        teach_skills: ['Yoga', 'Breathwork', 'Meditation'],
        learn_skills: ['Excel', 'Photography', 'English'],
        avatar_url: '🪴', created_at: isoHoursAgo(24 * 21)
      }
    ];

    var posts = [
      { id: 1, author_id: 2, type: 'teach', body: 'My grandmother taught me to make pasta without measuring anything. I would love to pass that on — flour, eggs, and a feel for the dough. We can cook together over video and make a mess in two kitchens.', skill_tag: 'Fresh pasta from scratch', category: 'cooking', created_at: isoHoursAgo(5) },
      { id: 2, author_id: 3, type: 'teach', body: 'The best camera is the one in your pocket. I can show you how to find light in ordinary streets and edit a photo without making it look fake.', skill_tag: 'Phone street photography', category: 'photography', created_at: isoHoursAgo(9) },
      { id: 3, author_id: 1, type: 'teach', body: 'I can help you turn a messy idea into a clean poster or a simple portfolio page. We will start with one page and make it feel like you.', skill_tag: 'A portfolio page that feels like you', category: 'design', created_at: isoHoursAgo(22) },
      { id: 4, author_id: 4, type: 'teach', body: 'Money feels scary when nobody explains it. Let us build a simple monthly plan together — no spreadsheets full of shame, just a few numbers that make sense.', skill_tag: 'A budget you will actually use', category: 'finance', created_at: isoHoursAgo(30) },
      { id: 5, author_id: 5, type: 'teach', body: 'Spanish is easier when you are allowed to make mistakes. We can practise the phrases you actually need: ordering food, meeting neighbours, asking for help.', skill_tag: 'Conversational Spanish', category: 'languages', created_at: isoHoursAgo(36) },
      { id: 6, author_id: 6, type: 'learn', body: 'I can teach guitar and bread, but my balcony plants keep dying. Looking for a patient gardener who can explain what I am doing wrong.', skill_tag: 'Balcony gardening', category: 'gardening', created_at: isoHoursAgo(44) },
      { id: 7, author_id: 7, type: 'teach', body: 'A ten-minute morning practice for people who think they do not have time for yoga. We will breathe, stretch, and begin the day a little softer.', skill_tag: 'Ten-minute morning yoga', category: 'fitness', created_at: isoHoursAgo(52) },
      { id: 8, author_id: 3, type: 'learn', body: 'I would love to learn to cook one good meal for friends. Something forgiving, with vegetables and a little patience.', skill_tag: 'A forgiving dinner recipe', category: 'cooking', created_at: isoHoursAgo(64) }
    ];

    var likes = [
      { user_id: 1, post_id: 1, created_at: isoHoursAgo(4) },
      { user_id: 3, post_id: 1, created_at: isoHoursAgo(3) },
      { user_id: 4, post_id: 1, created_at: isoHoursAgo(2) },
      { user_id: 1, post_id: 2, created_at: isoHoursAgo(8) },
      { user_id: 5, post_id: 2, created_at: isoHoursAgo(7) },
      { user_id: 2, post_id: 3, created_at: isoHoursAgo(20) },
      { user_id: 6, post_id: 3, created_at: isoHoursAgo(19) },
      { user_id: 7, post_id: 4, created_at: isoHoursAgo(28) },
      { user_id: 1, post_id: 5, created_at: isoHoursAgo(34) },
      { user_id: 2, post_id: 7, created_at: isoHoursAgo(50) }
    ];

    var comments = [
      { id: 1, author_id: 1, post_id: 1, body: 'This is exactly the kind of lesson I hoped to find here. 🍝', created_at: isoHoursAgo(4) },
      { id: 2, author_id: 5, post_id: 1, body: 'Can we do a language-and-pasta swap?', created_at: isoHoursAgo(3) },
      { id: 3, author_id: 2, post_id: 3, body: 'Your work feels warm, not corporate. I would love this.', created_at: isoHoursAgo(18) },
      { id: 4, author_id: 7, post_id: 4, body: 'The no-shame spreadsheet is a great idea.', created_at: isoHoursAgo(26) },
      { id: 5, author_id: 1, post_id: 6, body: 'I can help with the plants. I have a balcony full of survivors. 🌿', created_at: isoHoursAgo(40) }
    ];

    var sessions = [
      { id: 1, organizer_id: 1, participant_id: 2, skill_tag: 'Fresh pasta', description: 'Two kitchens, one dough. Bring flour and eggs.', scheduled_at: isoInDays(1, 18), duration: 60, status: 'accepted', created_at: isoHoursAgo(6) },
      { id: 2, organizer_id: 2, participant_id: 1, skill_tag: 'Social media basics', description: 'A gentle start for sharing your pasta story online.', scheduled_at: isoInDays(3, 17), duration: 45, status: 'pending', created_at: isoHoursAgo(12) },
      { id: 3, organizer_id: 3, participant_id: 1, skill_tag: 'Street photography walk', description: 'We will walk a virtual route through Tokyo light.', scheduled_at: isoInDays(5, 9), duration: 90, status: 'pending', created_at: isoHoursAgo(20) }
    ];

    var conversations = [
      { id: 1, created_at: isoHoursAgo(7) },
      { id: 2, created_at: isoHoursAgo(15) },
      { id: 3, created_at: isoHoursAgo(26) }
    ];
    var convMembers = [
      { conv_id: 1, user_id: 1 }, { conv_id: 1, user_id: 2 },
      { conv_id: 2, user_id: 1 }, { conv_id: 2, user_id: 3 },
      { conv_id: 3, user_id: 1 }, { conv_id: 3, user_id: 7 }
    ];
    var messages = [
      { id: 1, conv_id: 1, sender_id: 2, body: 'Ciao! I saw your post about design. Your work is lovely. 🌻', created_at: isoHoursAgo(7) },
      { id: 2, conv_id: 1, sender_id: 1, body: 'Thank you, Maria! I would love to learn pasta. I can help you with photos of your food.', created_at: isoHoursAgo(6.5) },
      { id: 3, conv_id: 1, sender_id: 2, body: 'That sounds perfect. Sunday evening? We can start with tagliatelle.', created_at: isoHoursAgo(6) },
      { id: 4, conv_id: 2, sender_id: 1, body: 'Your Tokyo photos are beautiful. How do you find that light?', created_at: isoHoursAgo(15) },
      { id: 5, conv_id: 2, sender_id: 3, body: 'Thank you! It is mostly patience. I can show you on a walk. 🌇', created_at: isoHoursAgo(14) },
      { id: 6, conv_id: 3, sender_id: 7, body: 'Would you like to try a ten-minute breathwork session? No experience needed.', created_at: isoHoursAgo(2) }
    ];

    var reviews = [
      { id: 1, reviewer_id: 2, reviewee_id: 1, rating: 5, comment: 'Aaditya made my little website look beautiful. Patient and kind.', created_at: isoHoursAgo(24 * 6) },
      { id: 2, reviewer_id: 3, reviewee_id: 1, rating: 5, comment: 'Great eye and a quick learner. A generous swap partner.', created_at: isoHoursAgo(24 * 12) },
      { id: 3, reviewer_id: 4, reviewee_id: 1, rating: 4, comment: 'Clear, thoughtful, and never made me feel behind.', created_at: isoHoursAgo(24 * 20) }
    ];

    var data = {
      users: users, posts: posts, likes: likes, comments: comments,
      sessions: sessions, conversations: conversations, conv_members: convMembers,
      messages: messages, reviews: reviews
    };
    Object.keys(data).forEach(function (key) {
      localStorage.setItem('ss_' + key, JSON.stringify(data[key]));
    });
    localStorage.setItem('ss_session', JSON.stringify({ id: 1, username: 'aaditya' }));
    localStorage.setItem('ss_demo_seed', DEMO_VERSION);
  }

  function inPagesFolder() {
    return /\/pages\//.test(window.location.pathname);
  }

  function startDemo() {
    try {
      localStorage.setItem('ss_demo', '1');
      localStorage.removeItem('ss_demo_seed');
      seedDemo();
    } catch (e) {}
    window.location.href = inPagesFolder() ? 'feed.html' : 'pages/feed.html';
  }

  function exitDemo() {
    try {
      localStorage.removeItem('ss_demo');
      localStorage.removeItem('ss_session');
      localStorage.removeItem('ss_demo_seed');
    } catch (e) {}
    window.location.href = inPagesFolder() ? '../index.html' : 'index.html';
  }

  var useDemo = demo || !hasCloud;
  if (useDemo) seedDemo();

  window.API = useDemo ? window.LocalAPI : window.CloudAPI;
  window.API.isDemo = useDemo;
  window.API.isOfflineFallback = !demo && !hasCloud;
  window.API.startDemo = startDemo;
  window.API.exitDemo = exitDemo;
})();
