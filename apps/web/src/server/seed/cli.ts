import { closeDb, getDb } from '../db/client';
import { seed } from './seed';

const db = getDb();
try {
  await seed({ db, log: console.log });
} finally {
  closeDb(db);
}
