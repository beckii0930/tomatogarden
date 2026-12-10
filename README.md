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

## Google Calendar availability (web)

The schedule page can query free/busy information for your primary Google Calendar and preview focus blocks within your configured working hours. It does not retrieve event titles or write events. Applying a preview replaces only the selected date's custom schedule, leaving weekday and weekend templates intact. Review it first; existing date-specific blocks will be replaced.

To configure it, create a Google Cloud project, enable Google Calendar API, configure the OAuth consent screen (including test users if the app is in testing), and create a **Web application** OAuth client. Add the exact web app origin, including scheme and port, to Authorized JavaScript origins (for example, `http://localhost:5173`). When the account server has Google credentials configured, the schedule page uses its public client ID automatically. Choose **Connect Google Calendar** and grant access. If the account server is unavailable, you may enter the public client ID on the schedule page. Google will ask for the `calendar.freebusy` permission. Client IDs are public identifiers; never enter a client secret in the page. A manually entered ID is stored on this device; the access token is held in memory only and is lost when the app reloads. Google authentication and calendar queries require an internet connection and may require reauthorization.

The calendar connection currently supports the web app only. Native iOS and Android sign-in requires platform-specific OAuth configuration and is not included. If you distribute the web app publicly, Google may require consent-screen verification. See [Google's OAuth setup guide](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid).

## Optional Tomato Garden accounts

Accounts are separate from Mira. The web app supports email/password and, when configured, Google sign-in. Signing in is optional; timer history, schedules, and settings remain stored locally in the current browser and **do not sync or become private per account**. Google sign-in does not automatically grant Calendar access; connect Calendar separately if desired. The Capacitor phone apps currently remain guest-only; native account sign-in has not been implemented.

Accounts require a Node.js 22.13+ server and a persistent SQLite database. Run `npm install` and `npm run dev`; this starts both Vite and the local account service. In local development, verification and password-reset links are printed in the terminal if email delivery is not configured. Use them only on your own local machine. Without the account server, the app continues to work as a guest.

For Google sign-in, copy `.env.example` to `.env`, set `APP_ORIGIN` to the exact web origin, and configure a separate Google Cloud web OAuth client with callback `APP_ORIGIN/api/auth/callback/google`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the server. Enable the desired Google OAuth consent screen and test users. Restart the development server after changing the configuration. A Google identity sign-in is distinct from the optional Calendar free/busy permission.

For production, run `npm run build` and `NODE_ENV=production npm start` behind HTTPS with `APP_ORIGIN` set to the public HTTPS origin and a unique randomly generated `BETTER_AUTH_SECRET` of at least 32 characters. Persist `AUTH_DATA_DIR` across restarts and back it up; SQLite is intended for a single persistent server, not an ephemeral or multi-instance deployment. The server serves the web app and `/api/auth` from the same origin. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to enable production email verification and password reset; without both, production email/password sign-in is disabled. Configure Google's credentials to enable Google sign-in. Never commit `.env`, the database, API keys, or client secrets. Production OAuth consent may require Google verification.

## Outlook Calendar availability (web)

Outlook support uses Microsoft Graph with a separate, optional consent flow. It supports personal Microsoft accounts and work or school accounts when the tenant permits delegated calendar access. The app requests `Calendars.ReadBasic` for the signed-in Microsoft user; this permission allows basic event details, including titles, although Tomato Garden requests only start time, end time, availability, and cancellation status. It reads the default Outlook calendar and never writes events. The token stays in the browser's memory for this visit. Suggestions are a preview; applying one replaces the chosen date's custom schedule. Google and Outlook previews are separate, not combined.

Register an app in [Microsoft Entra admin center](https://entra.microsoft.com/) under **App registrations**. Choose **Accounts in any organizational directory and personal Microsoft accounts** if you want both types of account. Add a **Single-page application** redirect URI of `http://localhost:5173/outlook-redirect.html` for local testing, and grant **Microsoft Graph → Delegated permissions → Calendars.ReadBasic**. Add `MICROSOFT_CLIENT_ID=<application (client) ID>` to the server's `.env` and restart the account service. This is a public application identifier; don't put a client secret in the browser. For deployment, register the exact HTTPS URL ending in `/outlook-redirect.html` at your app's own origin. Organizational policies may require administrator consent. [Microsoft’s registration and redirect documentation](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-redirect-uri)

On the Schedule page, choose **Connect Outlook Calendar**, approve the Microsoft consent prompt, and review the proposed blocks. Availability requires an internet connection. The Capacitor phone apps currently do not support native Outlook sign-in; use the web app.
