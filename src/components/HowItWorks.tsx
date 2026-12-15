import { REPO_URL } from './format.ts';

const PARTS = [
  ['Form', 'React form validates the message and starts the pipeline'],
  ['Database', 'Each lead is saved, then updated after every step'],
  ['AI triage', 'Labels the lead and drafts a reply; falls back to keyword rules'],
  ['Notify', 'Builds the Slack or Discord message; spam is archived'],
  ['Schedule', 'GitHub Actions cron sends the daily summary'],
  ['CI/CD', 'Tests, type checks and deploy run on every push'],
];

export function HowItWorks() {
  return (
    <section className="px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)]">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="mb-2 text-[clamp(26px,3.5vw,38px)]">How it's built</h2>
        <p className="mb-6 max-w-[68ch] text-neutral-600 dark:text-neutral-400">
          React, TypeScript and Tailwind, with every automation step as a small tested function. This demo runs fully in
          your browser with AI switched off; the same code calls an OpenAI-compatible API on a server once a key is
          added.
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
          {PARTS.map(([title, text]) => (
            <div key={title} className="border-t-[3px] border-neutral-950 pt-3 dark:border-neutral-100">
              <b className="block font-display text-lg">{title}</b>
              <span className="text-[15px] text-neutral-600 dark:text-neutral-400">{text}</span>
            </div>
          ))}
        </div>
      </div>
      <footer className="mx-auto mt-12 flex max-w-[1240px] flex-wrap justify-between gap-3 border-t-[1.5px] border-neutral-200 pt-5 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <span>Lead Inbox Autopilot · built by Joshua Gamiao</span>
        <a className="underline" href={REPO_URL}>
          Source code on GitHub
        </a>
      </footer>
    </section>
  );
}
