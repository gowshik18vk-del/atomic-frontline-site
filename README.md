# Atomic Frontline official site (free setup)

React + TypeScript + Vite + Tailwind 4. Firebase Spark plan (free): Auth + Firestore. Game files are hosted on GitHub Releases (free, up to 2 GB per file).

## Setup
1. Firebase: create a project. Authentication > Sign-in method > enable **Google** (set a support email). Create Firestore in locked mode.
2. Firestore > Rules: paste `firestore.rules`, replace `OWNER_EMAIL@gmail.com` and `ADMIN_CODE` with your Google email and private code, then Publish. Do this in the console only. This repo is public, so never commit the real values.
3. Project settings > add a Web app > copy the values into `.env` (see `.env.example`).
4. `npm install`, `npm run dev`, open `/#/admin`, type the admin code, click Sign in with Google.

## Publishing a build
1. GitHub repo > Releases > Draft a new release. Tag `v1.0.0`. Drag in the .exe/.apk files. Publish release (the repo must be public).
2. Right-click each attached file > Copy link address.
3. Admin > Publish a release > paste the link. The site checks the file with GitHub and stores its real name and size.

## Security
Public can read. Only the Google account in the rules, which has also supplied the correct admin code, can write to Firestore. The code is checked by Firestore itself, not by the page, and it never appears in the site code. Choose a long code: the Google account check is the main protection.\n\n## Deploy (free)\n`npm run build`, then `firebase deploy --only hosting` (Firebase Hosting, Spark plan). Add your domain under Authentication > Settings > Authorized domains.
