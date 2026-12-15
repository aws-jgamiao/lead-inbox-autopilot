// The daily summary job. GitHub Actions runs this every morning (see .github/workflows/daily-digest.yml).
//
//   npm run digest
//
// Optional environment variables:
//   AI_PROVIDER, AI_API_KEY, AI_MODEL, AI_BASE_URL  -> label leads with AI instead of rules
//   DIGEST_WEBHOOK_URL                              -> also post the summary to Slack or Discord

import { appendFileSync } from 'node:fs';
import { readAiConfig } from '../src/ai/index.ts';
import { buildDigest } from '../src/automation/digest.ts';
import { postToWebhook } from '../src/automation/notify.ts';
import { buildSeedLeads } from '../src/automation/seed.ts';

const now = new Date();
const config = readAiConfig(process.env);

// No database is connected yet, so the job runs on the sample leads.
// With Supabase, this line becomes a query for leads received in the last 24 hours.
const leads = await buildSeedLeads(now, config);

const digest = buildDigest(leads, now);
const triagedBy = [...new Set(leads.map((l) => l.triage?.source ?? 'none'))].join(', ');
const report = [
  digest.markdown,
  '',
  `_Leads: sample data (no database connected yet). Labelled by: ${triagedBy}._`,
].join('\n');

console.log(report);

// Shows the report on the workflow run's Summary page.
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}

const webhook = process.env.DIGEST_WEBHOOK_URL;
if (webhook) {
  await postToWebhook(webhook, { channel: '#leads', text: report, mentionOnCall: false });
  console.log('\nPosted the summary to the webhook.');
} else {
  console.log('\nDIGEST_WEBHOOK_URL is not set, so nothing was posted.');
}
