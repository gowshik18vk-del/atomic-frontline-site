# Atomic Frontline official site

React + TypeScript + Vite + Tailwind 4 + Firebase (Auth, Firestore, Storage).

## Setup (one time)
1. Firebase console: create a project. Enable **Authentication > Email/Password**, **Firestore** and **Storage**.
2. Project settings > Your apps > Web app. Copy the config values into `.env` (see `.env.example`).
3. Authentication > Users: add your admin email and password. Copy that user's **UID**.
4. Firestore: create collection `admins`, document ID = that UID (any field, e.g. `role: "admin"`).
5. Publish `firestore.rules` and `storage.rules` (Rules tabs in the console, or `firebase deploy --only firestore:rules,storage`).
6. `npm install`, then `npm run dev`. Open `/#/admin`, sign in.

## Upload your builds
Admin > Publish a release. Upload `Atomic_Frontline_Setup_1_0_0.exe` as **Windows installer** and `Atomic_Frontline-1_0_0-Portable.exe` as **Windows portable**, version 1.0.0.
File size is read from the file itself. Expected: 215,647,747 bytes (205.7 MB) and 203,783,996 bytes (194.3 MB).
SHA-256 for checking your uploads:
- Setup: 595d9370dd571be1f3cbf2eb6d3a9bc547ebc4be52e2c926519eafd7c1a7ed09
- Portable: f7c14be907c8429050387f6d8a91629506d762f09978b8ca5d1e30245a4786d9

## Security
Public can read. Only users listed in `admins/{uid}` can write to Firestore or Storage; enforced by the rules, not by hidden buttons. The `admins` collection cannot be written from the client. Firebase web config values are not secrets.

## Notes
- Storage on current Firebase plans needs the Blaze (pay-as-you-go) plan.
- Windows SmartScreen may warn on unsigned .exe files. Code signing fixes that.
- Deploy `dist/` (`npm run build`) to Firebase Hosting, Netlify or Vercel.
