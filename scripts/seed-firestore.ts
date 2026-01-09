import admin from 'firebase-admin';

import {
    coursesData,
    initialVouchers,
    initialCampaigns,
    mockAppointments,
    initialJobPostings,
    initialCandidates,
} from '../src/lib/data';

type WithId = { id: string };

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required env var: ${name}`);
    }
    return value;
}

function chunk<T>(items: T[], size: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        out.push(items.slice(i, i + size));
    }
    return out;
}

async function upsertCollection<T extends WithId>(
    db: admin.firestore.Firestore,
    collectionName: string,
    items: T[],
    reset: boolean
) {
    const colRef = db.collection(collectionName);

    if (reset) {
        const existing = await colRef.listDocuments();
        for (const batchDocs of chunk(existing, 450)) {
            const batch = db.batch();
            for (const docRef of batchDocs) batch.delete(docRef);
            await batch.commit();
        }
    }

    for (const batchItems of chunk(items, 450)) {
        const batch = db.batch();
        for (const item of batchItems) {
            batch.set(colRef.doc(item.id), item, { merge: true });
        }
        await batch.commit();
    }

    console.log(`Seeded ${items.length} docs -> ${collectionName}`);
}

async function main() {
    // Prefer explicit projectId; fall back to your existing NEXT_PUBLIC config.
    const projectId =
        process.env.FIREBASE_PROJECT_ID ||
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
        process.env.GCLOUD_PROJECT;

    if (!projectId) {
        throw new Error(
            'Missing project id. Set FIREBASE_PROJECT_ID (recommended) or NEXT_PUBLIC_FIREBASE_PROJECT_ID.'
        );
    }

    // Credentials:
    // - Recommended: set GOOGLE_APPLICATION_CREDENTIALS to a service account json file.
    // - Or use `gcloud auth application-default login`.
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            projectId,
        });
    }

    const db = admin.firestore();

    const reset = String(process.env.SEED_RESET || '').toLowerCase() === 'true';

    await upsertCollection(db, 'courses', coursesData, reset);
    await upsertCollection(db, 'vouchers', initialVouchers, reset);
    await upsertCollection(db, 'campaigns', initialCampaigns, reset);
    await upsertCollection(db, 'appointments', mockAppointments, reset);
    await upsertCollection(db, 'jobPostings', initialJobPostings, reset);
    await upsertCollection(db, 'candidates', initialCandidates, reset);

    console.log('Done.');
}

main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
