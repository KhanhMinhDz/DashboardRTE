# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Data storage (Firestore)

The dashboard now reads/writes these collections in Firestore:

- `students`, `users`
- `courses`, `leads`, `appointments`
- `invoices`
- `vouchers`, `campaigns`
- `jobPostings`, `candidates`

## Deploy Firestore rules (fix permissions errors)

If you see `Missing or insufficient permissions`, your Firebase project is still using older Firestore rules.

This repo includes `firestore.rules` and is configured to deploy it to the default project (`studio-8366110227-ad224`).

Run:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules
```

## Seeding initial data

This repo includes a small seeding script that uploads the sample datasets from `src/lib/data.ts`.

1) Install deps:

```bash
npm install
```

2) Set credentials for Firebase Admin SDK (pick one):

- Set `GOOGLE_APPLICATION_CREDENTIALS` to a service account JSON file, or
- Run `gcloud auth application-default login`.

3) Run seed:

```bash
set FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
npm run seed:firestore
```

Optional: wipe + re-seed:

```bash
set FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
set SEED_RESET=true
npm run seed:firestore
```
