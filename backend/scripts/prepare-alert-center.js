// Dry run by default. Does not modify legacy records or infer historical recovery.
require('module-alias/register');
require('dotenv').config({ path: '.env' });
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);
const { seedRules } = require('../services/monitoringScheduler');
async function main() {
  await mongoose.connect(process.env.DATABASE);
  const names = ['Alert', 'MonitoringIncident', 'MonitoringState', 'MonitoringRule', 'IncidentReceipt', 'IncidentEvent', 'MonitoringInbox', 'MonitoringAudit', 'MonitoringLease'];
  for (const name of names) require(`../models/appModels/${name}`);
  const legacy = mongoose.model('Alert');
  const indexes = await legacy.collection.indexes();
  const ttl = indexes.filter(index => index.key.expiry === 1 && index.expireAfterSeconds != null);
  console.log('Legacy records:', await legacy.countDocuments({}));
  console.log('Legacy retention indexes to remove to preserve history:', ttl.map(index => index.name));
  if (!process.argv.includes('--apply')) { console.log('Dry run. Run with --apply after backup and deployment review.'); return; }
  for (const name of names.filter(name => name !== 'Alert')) await mongoose.model(name).createIndexes();
  await seedRules();
  for (const index of ttl) await legacy.collection.dropIndex(index.name);
  console.log('Prepared new collections/rules. Legacy history retained; no records rewritten.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
