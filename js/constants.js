/* ─────────────────────────────────────────────────────────────
   Skill Swap — shared vocabulary
   Visual-first: every category has an emoji, a colour and a verb.
   ───────────────────────────────────────────────────────────── */

const SKILL_CATEGORIES = [
  { id: 'cooking',     label: 'Cooking',      icon: '🍳', color: '#E0A56E', tint: 'rgba(224,165,110,0.14)', verb: 'Cook' },
  { id: 'technology',  label: 'Technology',   icon: '💻', color: '#8FB6D9', tint: 'rgba(143,182,217,0.14)', verb: 'Build' },
  { id: 'art',         label: 'Art & Craft',  icon: '🎨', color: '#D9A0B4', tint: 'rgba(217,160,180,0.14)', verb: 'Create' },
  { id: 'music',       label: 'Music',        icon: '🎵', color: '#D8B878', tint: 'rgba(216,184,120,0.14)', verb: 'Play' },
  { id: 'sports',      label: 'Sports',       icon: '⚽', color: '#9CC3A8', tint: 'rgba(156,195,168,0.14)', verb: 'Play' },
  { id: 'languages',   label: 'Languages',    icon: '🗣️', color: '#B7A8D9', tint: 'rgba(183,168,217,0.14)', verb: 'Speak' },
  { id: 'fitness',     label: 'Fitness',      icon: '💪', color: '#D99A92', tint: 'rgba(217,154,146,0.14)', verb: 'Move' },
  { id: 'photography', label: 'Photography',  icon: '📸', color: '#A9B8C9', tint: 'rgba(169,184,201,0.14)', verb: 'Capture' },
  { id: 'gardening',   label: 'Gardening',    icon: '🌱', color: '#A8C39B', tint: 'rgba(168,195,155,0.14)', verb: 'Grow' },
  { id: 'finance',     label: 'Finance',      icon: '💰', color: '#D9C27E', tint: 'rgba(217,194,126,0.14)', verb: 'Plan' },
  { id: 'writing',     label: 'Writing',      icon: '✍️', color: '#C9A8D9', tint: 'rgba(201,168,217,0.14)', verb: 'Write' },
  { id: 'diy',         label: 'DIY & Home',   icon: '🔨', color: '#D9B08F', tint: 'rgba(217,176,143,0.14)', verb: 'Make' },
  { id: 'dance',       label: 'Dance',        icon: '💃', color: '#D99AA8', tint: 'rgba(217,154,168,0.14)', verb: 'Dance' },
  { id: 'mindfulness', label: 'Mindfulness',  icon: '🧘', color: '#9BC4C9', tint: 'rgba(155,196,201,0.14)', verb: 'Breathe' },
  { id: 'design',      label: 'Design',       icon: '✏️', color: '#B9A8D9', tint: 'rgba(185,168,217,0.14)', verb: 'Design' }
];

function getCategoryInfo(id) {
  return SKILL_CATEGORIES.find(function (c) { return c.id === id; }) ||
    { id: id || 'other', label: id || 'Skill', icon: '✨', color: '#D8B878', tint: 'rgba(216,184,120,0.14)', verb: 'Share' };
}

/* A few friendly starting points for each category. */
const SKILL_SUGGESTIONS = {
  cooking: ['Pasta from scratch', 'South Indian breakfast', 'Baking bread', 'Family curry'],
  technology: ['Build a website', 'Use AI tools', 'Excel basics', 'Fix your phone'],
  art: ['Watercolour', 'Sketching', 'Hand lettering', 'Clay pottery'],
  music: ['Guitar chords', 'Singing', 'Music production', 'Tabla basics'],
  sports: ['Cricket batting', 'Football drills', 'Chess openings', 'Badminton'],
  languages: ['Conversational English', 'Hindi', 'Spanish', 'Sign language'],
  fitness: ['Home workouts', 'Yoga flow', 'Running plan', 'Strength basics'],
  photography: ['Phone photography', 'Portrait light', 'Photo editing', 'Storytelling'],
  gardening: ['Balcony garden', 'Composting', 'Seasonal planting', 'Plant care'],
  finance: ['Budgeting', 'Saving habits', 'Investing basics', 'Freelance pricing'],
  writing: ['Short stories', 'Resume writing', 'Poetry', 'Content writing'],
  diy: ['Repair a tap', 'Upcycle furniture', 'Sew a tote', 'Paint a wall'],
  dance: ['Bollywood basics', 'Salsa', 'Hip-hop', 'Freestyle'],
  mindfulness: ['Meditation', 'Breathwork', 'Journaling', 'Better sleep'],
  design: ['Canva posters', 'UI design', 'Logo design', 'Colour theory']
};

/* Emoji avatars let people be recognisable without a photo. */
const AVATAR_EMOJIS = [
  '🦊', '🐼', '🦉', '🐝', '🐬', '🦋', '🐙', '🦁',
  '🌻', '🌿', '🍋', '🍑', '🪴', '🌙', '🪐', '✨',
  '🚀', '🎨', '🎸', '📚', '🍳', '🧶', '🎬', '🧠'
];

/* One-tap phrases for the composer, chat and voice-first users. */
const QUICK_PHRASES = [
  { icon: '👋', text: 'Hello! I would love to swap skills with you.' },
  { icon: '🎓', text: 'I can teach this step by step.' },
  { icon: '📚', text: 'I am a beginner and excited to learn.' },
  { icon: '🤝', text: 'Let us find a time that works for both of us.' },
  { icon: '🌱', text: 'I can practise with you and share feedback.' }
];

const CHAT_PHRASES = [
  { icon: '👋', text: 'Hello! 👋' },
  { icon: '🙏', text: 'Thank you! 🙏' },
  { icon: '🤝', text: 'Can we swap skills? 🤝' },
  { icon: '📅', text: 'When are you free? 📅' },
  { icon: '👍', text: 'Sounds good! 👍' }
];

/* Weekly community prompts — a gentle reason to post. */
const CHALLENGES = [
  { icon: '🍲', title: 'Teach a family recipe', text: 'Share a dish you grew up with and the story behind it.', category: 'cooking', prompt: 'I can teach a family recipe…' },
  { icon: '🪴', title: 'Grow something together', text: 'Swap one gardening tip that actually worked for you.', category: 'gardening', prompt: 'My best gardening tip is…' },
  { icon: '📷', title: 'One photo, one lesson', text: 'Teach the story behind a photo you love.', category: 'photography', prompt: 'This photo taught me…' },
  { icon: '🎶', title: 'Share a three-chord song', text: 'Teach someone the first song you ever learned.', category: 'music', prompt: 'I can teach this song…' },
  { icon: '💬', title: 'Teach a useful phrase', text: 'Share a phrase from your language and when to use it.', category: 'languages', prompt: 'In my language, we say…' },
  { icon: '🧘', title: 'A minute of calm', text: 'Share a tiny ritual that helps you slow down.', category: 'mindfulness', prompt: 'My favourite way to slow down is…' },
  { icon: '🛠️', title: 'Fix one small thing', text: 'Teach a repair that saves money and waste.', category: 'diy', prompt: 'I can show you how to fix…' }
];

const SESSION_STATUS = {
  pending:   { icon: '⏳', label: 'Pending',   className: 'pending' },
  accepted:  { icon: '✅', label: 'Confirmed', className: 'accepted' },
  declined:  { icon: '🙅', label: 'Declined',  className: 'declined' },
  cancelled: { icon: '✖️', label: 'Cancelled', className: 'cancelled' }
};

/* Friendly names for the built-in read-aloud voices. */
const VOICE_LANGUAGES = [
  { id: 'en-IN', label: 'English (India)', flag: '🇮🇳' },
  { id: 'en-US', label: 'English (US)', flag: '🇺🇸' },
  { id: 'en-GB', label: 'English (UK)', flag: '🇬🇧' },
  { id: 'hi-IN', label: 'हिन्दी', flag: '🇮🇳' },
  { id: 'mr-IN', label: 'मराठी', flag: '🇮🇳' },
  { id: 'ta-IN', label: 'தமிழ்', flag: '🇮🇳' },
  { id: 'te-IN', label: 'తెలుగు', flag: '🇮🇳' },
  { id: 'bn-IN', label: 'বাংলা', flag: '🇮🇳' },
  { id: 'gu-IN', label: 'ગુજરાતી', flag: '🇮🇳' }
];
