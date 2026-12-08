# Tomato Garden

A standalone, local-first focus timer. Grow a tomato with each completed focus session, then take a break after a cycle. Settings, active sessions, and history stay on this device.

## Local setup

Requires Node.js 20 or newer. In this directory run:

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Run `npm test` for timer logic tests and `npm run build` to type-check and create the production site in `dist/`. Use `npm run preview` to preview the production build.

## Deploy and install

Deploy the contents of `dist/` to any static host with HTTPS (or use localhost for development). The relative base supports deployment under a subdirectory. Open the site online once to cache the app, then use your browser's install or Add to Home Screen option. Offline support is available after the first successful load; the development server does not register the service worker.

Notifications require browser permission and a secure context. Sound playback may depend on browser interaction and device settings. Browsers do not reliably run timers or send alerts when the app is closed or the device is asleep. On return, the timestamp-based timer catches up and records a completed session once. Automatic progression begins when the app observes completion; it cannot progress through sessions while fully closed. Local data can be lost if browser storage is cleared and is not synced between devices.

## Native iOS and Android apps

The `ios/` and `android/` folders are standalone Capacitor projects. They bundle the production web assets on the device; no server or login is required. Install dependencies first, then run:

```sh
npm run mobile:sync
npm run mobile:ios      # opens Xcode on macOS
# or
npm run mobile:android  # opens Android Studio
```

In Xcode, select your development team and an iPhone or simulator, then run the `App` scheme. Installing on a physical iPhone requires Apple signing. In Android Studio, install the required SDKs, let Gradle sync, and run on a device or emulator. Re-run `npm run mobile:sync` after changing web code before building in either IDE. For distribution, configure your own signing and follow the platform store requirements.

The native shell stores its own data separately from the browser and other devices. The current native app plays its completion sound while open, but does **not** schedule operating-system notifications in the background. Timer completion is reconciled when the app returns to the foreground. Web notifications, where supported, are independent of native notifications.

The default rhythm is 25 minutes of focus followed by a 5-minute break, with a 20-minute long break after four focus sessions. All durations and the cycle length can be changed in Settings. Existing custom settings are retained.
