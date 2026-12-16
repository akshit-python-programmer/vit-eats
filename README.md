# VIT Eats 🍛

A Messit-style menu app for the food outlets at VIT Vellore. It runs on **iPhone and Android** from one codebase (Expo / React Native).

## Features
- **Outlets:** every campus outlet with its location, timings, price range and a live **Open / Closed** status. Overnight hours like 8 PM–3 AM are handled.
- **Filters:** Open now, Central, Academic, Men's Hostel, Ladies' Hostel, plus search by name or cuisine.
- **Full menus:** grouped by category, with Indian veg 🟩 / egg 🟨 / non-veg 🟥 markers, "Popular" tags, search inside the menu, and chips that jump to a category.
- **Find a dish:** search across *all* outlets ("cold coffee", "maggi") and sort cheapest first, with Veg-only and Open-now filters.
- **Favourites:** save outlets and dishes. They're stored on the phone and still there after it restarts.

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
App.tsx                    navigation (tabs + outlet screen)
src/data/outlets.ts        ← all menu data lives here
src/screens/               Outlets, Outlet menu, Dishes, Favourites
src/components/ui.tsx      cards, chips, veg marker, search bar
src/utils/hours.ts         open/closed logic
```
