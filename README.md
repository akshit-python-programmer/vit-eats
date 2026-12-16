# VIT Eats 🍛

A Messit-style menu app for the food outlets at VIT Vellore. It runs on **iPhone and Android** from one codebase (Expo / React Native).

## Features
- **Outlets:** every campus outlet with its location, timings, price range and a live **Open / Closed** status. Overnight hours like 8 PM–3 AM are handled.
- **Filters:** Open now, Central, Academic, Men's Hostel, Ladies' Hostel, plus search by name or cuisine.
- **Full menus:** grouped by category, with Indian veg 🟩 / egg 🟨 / non-veg 🟥 markers, "Popular" tags, search inside the menu, and chips that jump to a category.
- **Find a dish:** search across *all* outlets ("cold coffee", "maggi") and sort cheapest first, with Veg-only and Open-now filters.
- **Favourites:** save outlets and dishes. They're stored on the phone and still there after it restarts.

- **Student login** requires Google and a verified `@vitstudent.ac.in` address. The app rechecks restored sessions.
- **Profile:** name (pre-filled from the email), registration number, hostel/room, phone, food preference (Vegetarian turns on "Veg only" in dish search automatically), Student and batch badges, favourites count, sign out, delete account.

## 🔐 Firebase setup (one time, ~10 minutes)
1. Go to the [Firebase console](https://console.firebase.google.com) → **Add project** (Analytics can be off).
2. In Firebase Authentication, enable Google and disable Email/Password and other sign-in providers.
3. **Build → Firestore Database → Create database** (production mode; choose the `asia-south1` Mumbai region).
4. **Project settings → General → Your apps → Web (`</>`)** → register an app and copy the config values.
5. In this folder: `cp .env.example .env` and paste those values in.
6. Deploy the security rules: `npx firebase-tools login`, then `npx firebase-tools use --add` (pick your project), then `npm run deploy:rules`.
7. Check the Google configuration below.
8. Restart with `npx expo start -c`.

### Google sign-in

Enable Google under Firebase Authentication → Sign-in method and select a support email. Add each web hostname under Authentication → Settings → Authorized domains, including localhost for local testing. Web uses Firebase's Google popup with the existing Firebase config.

For native builds, use OAuth clients from the same Google Cloud project.

- Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` to the Web application client ID on both platforms.
- Register Android package `com.viteats.app` with the signing SHA-1 for each build you distribute.
- Register iOS bundle ID `com.viteats.app` and set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` to its iOS client ID. Expo derives the callback scheme from it.
- Rebuild with these variables using a development or release build. Expo Go lacks the native Google module. Never put client secrets in public variables.

Test with a student account, cancel the chooser, and try a staff or personal account. Only verified students should reach the menu.

### Student access

The app checks the current Google sign-in provider, verified email and exact student domain. Firestore independently checks all three token claims and restricts profile access to the owner. Firebase Auth may still create an account record before the app signs out an ineligible user. Blocking account creation requires Identity Platform blocking functions.

### Testing locally without a Firebase project
```bash
npm run emulators            # Auth + Firestore emulators (needs Java)
npm run test:rules           # 16 security-rule checks: Gmail, look-alike domains, role spoofing, etc.
```
To point the app at the emulators, set `EXPO_PUBLIC_USE_FIREBASE_EMULATOR=1` in `.env`. On a real phone, also set the emulator host to your laptop's LAN IP.

## ⚠️ Menu data is a sample
All outlets, menus, prices and timings are in **`src/data/outlets.ts`**, and the current entries are **placeholders**. Before you share the app:
1. Photograph each outlet's menu board on campus.
2. Edit that outlet in `outlets.ts`. Each dish is one line: `['Masala Dosa', 55, 'veg', true]` = name, ₹ price, diet, popular?
3. Set `verified: true` on the outlet. This removes the "Sample menu" badge and warning.

You can add or remove outlets by copying an existing block.

## Run it on your phone
```bash
npm install
npx expo start
```
Install **Expo Go** from the App Store / Play Store and scan the QR code. Your phone and laptop need to be on the same Wi-Fi network. On campus Wi-Fi, try `npx expo start --tunnel`.

## Publish to the App Store / Play Store
```bash
npx eas-cli@latest build --platform all
npx eas-cli@latest submit
```
This needs an Expo account. The Play Store charges a one-time $25 fee and the App Store needs an Apple Developer account ($99 a year).

## Project layout
```
App.tsx                    auth gate + navigation
src/context/Auth.tsx       Google sign-in, session checks, profile (Firestore users/{uid})
src/lib/firebase.ts        Firebase init from .env (+ emulator switch)
src/lib/vitEmail.ts        allowed domains, name/batch guessing, error messages
firestore.rules            server-side student-only rules
scripts/test-rules.mjs     rules test suite (run against the emulators)
src/data/outlets.ts        ← all menu data lives here
src/screens/               Sign in, Outlets, Outlet menu, Dishes, Favourites, Profile
src/components/ui.tsx      cards, chips, veg marker, search bar
src/utils/hours.ts         open/closed logic
```

## 🔥 Web version on Firebase Hosting
The web app is hosted on the `picniic-cc869` Firebase project at https://picniic-cc869.web.app.

**Deploy from your computer:** `npx firebase-tools login` (once), then `npm run deploy:web`. This builds into `dist/` and uploads it.

**Deploy automatically on every push to `main`** (`.github/workflows/deploy-firebase-hosting.yml`): run `npx firebase-tools init hosting:github` once. It creates the `FIREBASE_SERVICE_ACCOUNT_PICNIIC_CC869` repository secret for you; when it asks to overwrite files, answer **No** so the existing workflow and `firebase.json` are kept. Until that secret exists, the workflow does nothing.

## 🌐 Web version on GitHub Pages
Every push to `main` builds the web version and deploys it via `.github/workflows/deploy-pages.yml`.
1. Repo **Settings → Pages → Source: GitHub Actions**.
2. (Optional) Repo **Settings → Secrets and variables → Actions → Variables**: add `EXPO_PUBLIC_FIREBASE_*` values only to point the site at a different Firebase project than the built-in one.
3. Firebase console → **Authentication → Settings → Authorized domains**: add `<your-username>.github.io`.
4. Re-run the workflow (Actions tab → *Deploy web app to GitHub Pages* → Run workflow).

The site is served from `/vit-eats/` (the workflow sets `EXPO_BASE_URL=/vit-eats`, read by `app.config.js`). If you rename the repo, change that too.
