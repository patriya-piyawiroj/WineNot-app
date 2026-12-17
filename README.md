# WineNot — the collection

A React Native + TypeScript app for landscape iPad and Android tablets, built with Expo. Discover the bottles, choose what feels right, and explore a personal shortlist.

## Run

Use Node.js 24 LTS and npm.

```sh
npm install
npm start
```

iPad simulator with hot reload. Leave this process running; saving a file refreshes the app:

```sh
npm run ios
```

That boots the iPad Pro 11-inch (M5) simulator and serves the app through Metro in Expo Go. It needs Xcode's Simulator.

USB-connected iPad. Plug the iPad in, unlock it, and tap Trust if the iPad asks. Then:

```sh
npx expo run:ios --device
```

Choose the iPad from the list, not a simulator. The first run compiles a debug build with Xcode, signs it with your Apple ID development account, installs it over the cable, and starts Metro. Leave that process running; saving a file refreshes the iPad. If iOS asks for Developer Mode, turn it on under Settings → Privacy & Security, restart the iPad, and run the command again.

Use this command instead of `npm run ios`. That script only opens the simulator. After the iPad already has the debug build, a later JavaScript-only session can be `npm start` with the iPad unlocked and on the same network as the Mac. Run `npx expo run:ios --device` again after a native module or `app.json` change.

```sh
npm run android
```

Android builds require Android Studio and an emulator or device. Expo generates the native projects from `app.json`.

## The experience

- **Showcase:** a photographic bottle carousel in a dark walnut studio. Swipe horizontally to move through a diagonal row of bottles. Scale, perspective, vertical position, opacity and focus change together. The front bottle is crisp; distant bottles fade into blur. Previous/next buttons and screen-reader adjustment actions provide alternatives to swiping.
- **Cellar:** all four bottles on one screen. Tap a bottle to focus it in the showcase.
- **Recommend me something:** a frosted-glass pane covering more than half the frame. Taste and mood stay as chip rails. Food opens a grid of dishes. For me keeps the list personal; gift for someone else asks who they are, what kind of person they are, and the season or occasion. The bottle scene dims and softens behind the pane.
- **Your personal edit:** Recommend opens four ordered wines with explanations tied to the selected chips, context for the occasion or recipient, and explicit differences from the requested tastes. Refine choices returns to the pane with selections intact. With nothing selected, the list becomes a curated starting point.

Matching is deterministic and local, using editorial sample profiles. Taste and food carry more weight than mood or occasion; each category has a fixed scoring budget. Mood associations are atmosphere cues, not claims about wine's effects. Recipient relationships such as Mom and Dad do not imply tastes. There is no trained recommendation model, real customer/cohort evidence, persistent user profile or backend. Choices reset when the app restarts.

There are no comparison tools, detail pages or checkout flows. The earlier web prototype has been deleted.

The stage fills the tablet safe area. It keeps the 1194 × 834 composition, then grows whichever axis has room so bottles, rows and bars expand to the width instead of sitting in a letterboxed frame. Portrait and phone layouts are outside this version's scope. Reduced Motion makes bottle changes immediate instead of moving through depth.

English, Thai and Mandarin are built in. The header switches among EN, ไทย and 中文. Wine names stay as written.

## Rendering

The depth effect is a custom native **2.5D composition**, using transparent photographic cutouts and perspective transforms rather than a WebView or 3D bottle meshes. Sharp and blurred copies crossfade; transforms and opacity settle on the native animation driver. Virtual bottle positions wrap seamlessly through the collection. All images and fonts are bundled locally.

## Files

- `src/app/index.tsx`: main showcase and wine information.
- `src/app/cellar.tsx`: simple collection overview.
- `src/app/recommendations.tsx`: personalized sample shortlist and explanations.
- `src/components/PreferencePane.tsx`: native blur, glass treatment and scrollable choice rails.
- `src/data/preferences.ts` / `wineProfiles.ts`: chip catalog and fictional matching profiles.
- `src/state/Preferences.tsx`: in-memory choices shared across routes.
- `src/lib/recommendations.ts`: deterministic ordering and selection-aware explanations.
- `src/components/DepthCarousel.tsx`: continuous depth, focus, touch gestures and settling animation.
- `src/components/Studio.tsx`: walnut environment, lighting and foreground shading.
- `src/components/Primitives.tsx`: tablet composition, typography and minimal navigation.
- `src/lib/carousel.ts`: wrapping and swipe decisions.
- `src/data/wines.ts`: the four fictional wines.
- `assets/bottles/`: transparent product photography.
- `assets/environment/walnut-studio.png`: the locally bundled studio background.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run export
```

The tests cover carousel continuity and swipe decisions, multi-selection, ranking changes, explanations, empty or conflicting preferences and recipient neutrality. Export bundles JavaScript and assets for iOS and Android; it does not create signed store packages.

The glass pane uses `expo-blur` with a shared `BlurTargetView` for Android. Android 12+ uses native blur; older Android versions use the translucent fallback. Adding the blur module to an existing installed development build requires rebuilding with `npm run ios` or `npm run android`.

Wine names, descriptions and Thai-baht prices are sample data. This version has no live AI, inventory, purchase or personal-data collection. See `ASSETS.md` for image provenance and prompts.
# WineNot-app
