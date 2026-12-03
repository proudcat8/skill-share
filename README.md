# Skill Swap

**Learn. Teach. Belong.**

A warm, visual-first skill exchange. People teach what they already know and learn what they have always wanted to try — no money, no follower counts, just a fair swap.

The app is a static frontend (vanilla HTML, CSS and JavaScript) backed by Supabase. It also works as a self-contained demo with seeded local data, so you can explore every screen without an account or a database.

## What is inside

- **A calm, editorial interface** — ink, ivory and champagne; Fraunces + Manrope; subtle grain and motion.
- **Visual-first navigation** — 15 emoji-led skill worlds, icon labels, and one-tap phrases.
- **Read aloud** — every post, comment, message and page can be spoken with the Web Speech API.
- **Voice input** — microphone buttons fill posts, comments, messages, search and profile fields.
- **Comfort panel** — text size, high contrast, calm motion and a read-aloud language.
- **Skill matching** — see people whose “can teach” overlaps with your “want to learn”.
- **Sessions and video calls** — plan a swap, accept or decline, and meet in a Jitsi room.
- **Reviews and a skill wallet** — trust grows through kind words and showing up.
- **Demo mode** — a seeded neighbourhood of people, posts, chats, sessions and reviews.

## Quick start

```bash
npm start
```

Open <http://localhost:3000>. The built-in static server needs only Node — no dependencies to install. The original Express + SQLite server is still in the repository for reference; run it with `npm run legacy` after `npm install` if you want the old `/api` routes.

To try the app without an account, click **Explore the demo** on the landing page.

## Supabase setup

The cloud mode needs a Supabase project. The URL and anon key live in `js/client-api-supabase.js`.

1. Open **Supabase → SQL Editor → New query**.
2. Paste the contents of [`supabase-schema.sql`](supabase-schema.sql) and run it.
3. In **Authentication → Providers → Email**, turn **Confirm email** off. The app signs in with synthetic addresses such as `aaditya@skillswap.local`, so confirmation emails cannot be delivered.
4. Reload the app and create an account with a username and password.

The SQL adds the `reviews` table, fixes the `users` insert policy, and installs the `create_conversation()` function so one-to-one chats can be created atomically. It is safe to re-run.

## Project structure

```
skill-share/
├── index.html                  # Landing page
├── pages/
│   ├── auth.html               # Sign in / create account / demo entry
│   ├── feed.html               # Composer, feed, matches, challenge, wallet
│   ├── profile.html            # Profile, skills, reviews, wallet, editing
│   ├── messages.html           # Conversations, chat, quick phrases, calls
│   ├── schedule.html           # Calendar and session planning
│   └── call.html               # Jitsi lobby and call room
├── css/style.css               # Design system, layouts, accessibility modes
├── js/
│   ├── constants.js            # Skill worlds, emoji avatars, phrases, challenges
│   ├── utils.js                # Icons, speech, voice input, comfort, modals
│   ├── components.js           # Shared post/session/chat renderers + modals
│   ├── client-api-supabase.js  # CloudAPI (Supabase)
│   ├── client-api.js           # LocalAPI (seeded demo world)
│   ├── api.js                  # API selector + demo seeding
│   └── layout.js               # Sidebar, top bar, search, comfort, help
├── assets/                     # Logo, illustrations and gold icons
├── scripts/serve.js            # Zero-dependency static dev server
├── server.js                   # Legacy Express server (npm run legacy)
├── server/db.js                # Legacy SQLite layer
└── supabase-schema.sql         # Run this in Supabase
```

## Accessibility notes

- Use the **Listen** button in the top bar to read the current page, or the speaker beside a post, comment, message or session.
- Microphone buttons use the browser's speech recognition; Chrome on Android and desktop Chrome give the best results.
- **Comfort** (top bar or sidebar) changes text size, contrast, motion and read-aloud language.
- The layout is keyboard friendly: `/` focuses search, `Escape` closes dialogs, and every icon button has an accessible label.

## Android WebView

The same pages run inside the existing Android wrapper. The app avoids framework dependencies and uses responsive layouts, a fixed bottom navigation on small screens, and a call page that can open in a new tab or fall back to the current window if pop-ups are blocked.

## Credits

Created by Ayush Solanki. Built and designed with care by Aaditya Das.
