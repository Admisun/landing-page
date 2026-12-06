#!/usr/bin/env node
/**
 * Loads data/mba-pathways.seed.json into the Firestore collection
 * `mba_pathways` using firebase-admin.
 *
 * Credentials come from the environment, never from this file. Set ONE of:
 *   GOOGLE_APPLICATION_CREDENTIALS  path to a service-account key file
 *   GOOGLE_SERVICE_ACCOUNT_JSON     the service-account key as a JSON string
 * The script refuses to run without one of them.
 *
 * Usage:
 *   node scripts/seed-mba-pathways.mjs            create missing records only
 *   node scripts/seed-mba-pathways.mjs --update   also refresh existing records
 *
 * Records are written with the ids in the seed file. An existing record is
 * skipped unless --update is given, and --update never changes `published`,
 * so a record the owner already published stays published.
 *
 * Optional: FIREBASE_PROJECT_ID (default "admisun").
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { cert, getApps, initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const COLLECTION = 'mba_pathways';
const SEED_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../data/mba-pathways.seed.json'
);

function fail(message) {
  console.error(`seed-mba-pathways: ${message}`);
  process.exit(1);
}

async function loadSeed() {
  const raw = await readFile(SEED_PATH, 'utf8');
  const seed = JSON.parse(raw);
  if (!Array.isArray(seed.records) || seed.records.length === 0) {
    fail('the seed file has no records.');
  }
  for (const record of seed.records) {
    if (!record.id || !record.routeKey) fail('every seed record needs an id and a routeKey.');
    if (record.published !== false) fail(`record ${record.id} must be published: false in the seed file.`);
  }
  return seed.records;
}

function initAdmin() {
  const hasKeyFile = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  const hasKeyJson = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  if (!hasKeyFile && !hasKeyJson) {
    fail(
      'no credentials found. Set GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_SERVICE_ACCOUNT_JSON and run again.'
    );
  }

  let credential;
  if (hasKeyJson) {
    try {
      credential = cert(JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON));
    } catch {
      fail('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON.');
    }
  } else {
    credential = applicationDefault();
  }

  const app = getApps()[0] ?? initializeApp({
    credential,
    projectId: process.env.FIREBASE_PROJECT_ID || 'admisun',
  });
  return getFirestore(app);
}

function readFlag(name) {
  const prefix = `--${name}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

function readIdList(name, allIds) {
  const value = readFlag(name);
  if (value === null) return [];
  const ids = value === 'all' ? allIds : value.split(',').map((id) => id.trim()).filter(Boolean);
  const unknown = ids.filter((id) => !allIds.includes(id));
  if (unknown.length > 0) fail(`--${name} names unknown record id(s): ${unknown.join(', ')}.`);
  return ids;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log(`Usage: node scripts/seed-mba-pathways.mjs [options]
  (no options)          create records that do not exist yet (published: false)
  --update              refresh existing records from the seed file; never changes published
  --publish=id,id|all   set published: true on the named records
  --unpublish=id,id|all set published: false on the named records
  --list                show every record in Firestore (id, published, last checked)
  --dry-run             show what would change; write nothing
  --key=/path/key.json  service-account key file (instead of an environment variable)`);
    return;
  }

  const update = args.includes('--update');
  const dryRun = args.includes('--dry-run');
  const list = args.includes('--list');
  const keyPath = readFlag('key');
  if (keyPath) process.env.GOOGLE_APPLICATION_CREDENTIALS = keyPath;

  const records = await loadSeed();
  const seedIds = records.map((record) => record.id);
  const toPublish = readIdList('publish', seedIds);
  const toUnpublish = readIdList('unpublish', seedIds);
  const clash = toPublish.filter((id) => toUnpublish.includes(id));
  if (clash.length > 0) fail(`${clash.join(', ')} appears in both --publish and --unpublish.`);

  const db = initAdmin();
  const write = async (action) => {
    if (!dryRun) await action();
  };
  const tag = dryRun ? '(dry run) would ' : '';

  if (list) {
    const snapshot = await db.collection(COLLECTION).get();
    if (snapshot.empty) console.log(`${COLLECTION} is empty.`);
    snapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`${doc.id}  published: ${data.published}  lastChecked: ${data.lastChecked ?? 'none'}`);
    });
    return;
  }

  for (const record of records) {
    const { id, ...data } = record;
    const ref = db.collection(COLLECTION).doc(id);
    const existing = await ref.get();

    if (!existing.exists) {
      await write(() => ref.set(data));
      console.log(`${tag}create  ${COLLECTION}/${id} (published: false)`);
    } else if (update) {
      const { published, ...withoutPublished } = data;
      await write(() => ref.set(withoutPublished, { merge: true }));
      console.log(`${tag}update  ${COLLECTION}/${id} (published left unchanged)`);
    } else {
      console.log(`skip     ${COLLECTION}/${id} (already exists; use --update to refresh)`);
    }
  }

  for (const [ids, value] of [[toPublish, true], [toUnpublish, false]]) {
    for (const id of ids) {
      const ref = db.collection(COLLECTION).doc(id);
      await write(() => ref.set({ published: value }, { merge: true }));
      console.log(`${tag}set     ${COLLECTION}/${id} published: ${value}`);
    }
  }
}

main().catch((error) => {
  console.error('seed-mba-pathways: failed:', error.message);
  process.exit(1);
});
