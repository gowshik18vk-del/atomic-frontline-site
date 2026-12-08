# Atomic Frontline official site (free setup)

React + TypeScript + Vite + Tailwind 4. Firebase Spark plan (free): Auth + Firestore. Game files are hosted on GitHub Releases (free, up to 2 GB per file).

## Setup
1. Firebase: create a project. Authentication > Sign-in method > enable **Google** (set a support email). Create Firestore in locked mode.
2. Firestore > Rules: paste `firestore.rules`, replace `OWNER_EMAIL@gmail.com` and `ADMIN_CODE` with your Google email and private code, then Publish. Do this in the console only. This repo is public, so never commit the real values.
3. Project settings > add a Web app > copy the values into `.env` (see `.env.example`).
4. `npm install`, `npm run dev`, open `/#/admin`, type the admin code, click Sign in with Google.

## Publishing a build (the simple way)
The site reads your public GitHub Releases automatically (`src/config.ts` names the repo). Publish a release with the files attached and they appear on the Download page with their real name, size, version, date and notes. A button only appears if the file exists.
- File names: a `.exe` containing "Setup" is the Windows installer, a `.exe` containing "Portable" is the portable build, a `.apk` is Android.
- Publish a new version as a new release (new tag). Older ones stay in the version history.
- Expected sizes for 1.0.0: Setup 215,647,747 bytes (205.7 MB), Portable 203,783,996 bytes (194.3 MB).
- SHA-256: Setup 595d9370dd571be1f3cbf2eb6d3a9bc547ebc4be52e2c926519eafd7c1a7ed09, Portable f7c14be907c8429050387f6d8a91629506d762f09978b8ca5d1e30245a4786d9
- The admin dashboard "Publish a release" form is optional: it adds entries by GitHub file link. Gallery, hero and text editing still use the dashboard.

## Security
Public can read. Only the Google account in the rules, which has also supplied the correct admin code, can write to Firestore. The code is checked by Firestore itself, not by the page, and it never appears in the site code. Choose a long code: the Google account check is the main protection.\n\n## Deploy (free)\n`npm run build`, then `firebase deploy --only hosting` (Firebase Hosting, Spark plan). Add your domain under Authentication > Settings > Authorized domains.
