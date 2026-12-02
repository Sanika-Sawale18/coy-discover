# Coy Discover

A swipe-based **Discover** tab built for the Coy SDE intern assignment. It sits next to a blank **Home** tab and a **Matches** tab, and keeps Coy's core promise: **nobody learns who liked them unless it's mutual.**

Stack: Next.js 14 (App Router) with API routes, a JSON-file datastore, framer-motion for gestures. Mobile-first.

## Contents
- [Quick start](#quick-start)
- [Features](#features)
- [API reference](#api-reference)
- [Privacy design](#privacy-design)
- [Architecture](#architecture)
- [Tests](#tests)
- [Known limitations and next steps](#known-limitations-and-next-steps)
- [Part A: Feature suggestions](#part-a-feature-suggestions)

## Quick start

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000/discover>. For the best view, use your browser's device toolbar (F12, then Ctrl+Shift+M) and pick a phone size.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server. |
| `npm run build && npm start` | Production build and server. |
| `npm run seed` | Reset the data (clears all swipes and matches). The data is also created automatically on first request. |
| `npm test` | Run the backend tests. |

### Demo tips
- 10 of the 40 seeded profiles have already liked you. Keep liking people and a match will appear quickly.
- When you run out of profiles, click **Reset demo data** on the empty screen to start over.

## Features

**Tabs**
- **Home:** intentionally blank placeholder.
- **Discover:** the swipe deck.
- **Matches:** list of mutual matches, newest first.

**Swipe experience**
- One profile card at a time, with the next card peeking from behind.
- Drag right to like and left to pass. The card tilts and shows a **Like** or **Pass** stamp as you drag, then flies off the screen. A short, fast flick also counts.
- Buttons (✕ and ♥) for desktop, and the ← and → arrow keys.
- Swipes update instantly in the UI. If saving fails, the card comes back with an error message.
- A swiped profile never appears again, including after a reload.
- Empty state: "You're all caught up".

**Matching**
- A match happens only when you like someone who has already liked you.
- A full-screen **It's a match!** screen appears at that moment.
- The Matches tab lists every mutual match.

**Data**
- 40 mock profiles with name, age, photo, bio, college or city, and three interests.
- Photos are placeholders from randomuser.me, so an internet connection is needed to see them.

## API reference

All endpoints return JSON.

### `GET /api/feed`
Profiles you haven't swiped on yet, in a stable random order.
```json
{ "profiles": [ { "id": 7, "name": "Kavya", "age": 23, "photo": "...", "bio": "...", "city": "COEP, Pune", "interests": ["Coffee", "Chess", "Yoga"] } ] }
```

### `POST /api/swipe`
Body: `{ "profileId": 7, "direction": "like" }` where `direction` is `"like"` or `"pass"`.

```json
{ "matched": false, "profile": null }
```
```json
{ "matched": true, "profile": { "id": 3, "name": "Meera", "...": "..." } }
```
`profile` is filled in only when `matched` is true.

| Status | Meaning |
| --- | --- |
| 200 | Swipe recorded. |
| 400 | Invalid JSON, `profileId` isn't an integer, or `direction` is not `like` or `pass`. |
| 404 | No profile with that id. |
| 409 | You already swiped on this profile. |

### `GET /api/matches`
```json
{ "matches": [ { "id": 3, "name": "Meera", "age": 22, "matchedAt": "2026-12-02T10:15:00.000Z", "...": "..." } ] }
```

### `POST /api/reset`
Demo helper. Clears all swipes and matches.

## Privacy design

Coy's promise is that you only find out someone likes you if you like them too. Decisions made to protect that:

1. **The "likes you" flag never leaves the server.** It is stored as `likesMe` and removed from every response (feed, swipe and matches). The tests check this.
2. **The feed order can't leak anything.** The order is shuffled once when the data is created and stored, so it has no connection to who liked you.
3. **A non-match tells you nothing.** A like on someone who hasn't liked you returns `{ matched: false, profile: null }`, the same as a pass.
4. **Passing is permanent and silent.** If you pass on someone who liked you, they never show up in Matches and nothing tells you they liked you.
5. **A profile is only revealed as a match after you like them.**

## Architecture

```
app/
  layout.js              shell and bottom tab bar
  page.js                Home (blank)
  discover/page.js       swipe deck
  matches/page.js        matches list
  api/{feed,swipe,matches,reset}/route.js
components/
  SwipeDeck.js           deck, drag gestures, optimistic updates
  MatchModal.js          "It's a match!" screen
  TabBar.js
lib/
  store.mjs              all business logic (swipe rules, matching, persistence)
  seed-data.mjs          deterministic mock data
  db.mjs                 shared store instance for the API routes
scripts/seed.mjs         reset the data
tests/store.test.mjs     backend tests
data/db.json             created on first run (git-ignored)
```

Design choices:
- **Logic lives in `lib/store.mjs`, not in the routes.** The routes only parse requests and return responses, so the rules can be tested without a server.
- **One swipe per profile is enforced on the server.** Double taps and direct API calls can't create duplicates (409).
- **Writes are atomic.** The data is written to a temp file and renamed, so a crash can't corrupt it.
- **A JSON file keeps setup simple** (no native packages). Only `lib/store.mjs` would need to change to use SQLite or Postgres.
- **Single user:** there is no login, as the brief allows. The logged-in user is implied.

## Tests

```bash
npm test
```

Uses Node's built-in test runner. The tests cover the following:
- The seed has at least 30 profiles, and some have liked the user.
- Liking someone who liked you creates a match.
- Liking someone who didn't creates no match and returns no profile.
- Passing never creates a match, even on someone who liked you.
- Swiping on the same profile twice is rejected.
- The feed hides swiped profiles and never exposes `likesMe`.
- Matches never expose `likesMe`.
- Invalid input returns the right errors.
- Swipes and matches survive a reload (a new store instance reading the same file).

## Known limitations and next steps

- **Probing risk.** In any swipe app, a user could like every profile and see who matches, which reveals who liked them. The brief's rules require this flow, so the app allows it. Coy itself avoids this by making adding final and limiting free crushes. A realistic fix is a **daily like limit** (for example 20 per day), with unused likes not carrying over.
- **Not deployable on serverless hosts as-is.** Vercel and similar hosts have a read-only filesystem, so the JSON file can't be saved. Run it locally or replace the store with a hosted database such as Turso or Postgres.
- **No authentication or multiple users,** as allowed by the brief.
- **The API routes have no automated tests.** The tests cover the logic behind them.
- **Possible additions:** an undo for the last pass, filters (age, city), and a "who's new" indicator that doesn't depend on likes.

## Part A: Feature suggestions

*Based on Coy's FAQ and my use of the app: [add 1-2 lines here about what you actually noticed in the sign-up, invite or extra-slots screens].*

### 1. Earn extra crush slots by inviting friends
**What it does:** Each friend who joins through your invite link earns you a free crush slot, up to a cap (for example 3 extra). The slot is credited when the friend joins, regardless of who they add.

**Why it's needed:**
- Coy only works when both people are on the app, and most crushes aren't on it yet.
- The extra-slots screen is currently only a paywall, so users who won't pay ₹49 stop using the app.
- This turns those users into a growth channel and makes matches more likely.
- Paid slots still exist, so it complements revenue.

**Privacy:** The reward depends on "a friend joined," never on "your crush joined and added you."

### 2. Verified circles (college or workplace)
**What it does:** Users can opt in to verify a college or work email. The heads-up message can then say "Someone at your college added you on Coy," without saying who. Users can also see how many people from their circle are on Coy.

**Why it's needed:**
- The heads-up comes from an unknown sender, so many people will ignore it or assume it's spam.
- Most real crushes happen in shared places like college, work and hostels.
- Seeing that people nearby already use Coy makes joining feel safe.

**Privacy:** Only a general group is named, never the sender. For small groups (such as a class of 10) the group name is hidden so the sender can't be guessed. The feature is opt-in.
