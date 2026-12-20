import { getConfig } from '../config';
import { closeDb, getDb } from './client';
import { migrateDb } from './migrate';

const db = getDb();
migrateDb(db);
console.log(`Migrations applied to ${getConfig().databasePath}`);
closeDb(db);
