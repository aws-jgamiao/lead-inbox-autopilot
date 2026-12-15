import { REPO_URL } from './format.ts';
import { Icon, type IconName } from './Icon.tsx';

const PARTS: [IconName, string, string][] = [
  ['inbox', 'Form', 'Validates the message and starts the pipeline.'],
  ['database', 'Database', 'Each lead is saved, then updated after every step.'],
  ['sparkles', 'AI triage', 'Labels the lead and drafts a reply, with keyword rules as a backup.'],
  ['bell', 'Notify', 'Builds the Slack or Discord message. Spam is archived.'],
  ['clock', 'Schedule', 'A GitHub Actions cron job sends the daily summary.'],
  ['shield', 'CI/CD', 'Type checks, lint, 16 tests and deploy on every push.'],
];

export function HowItWorks() {
  return (
    <>
      <section className="container-page mt-16">
        <div className="max-w-2xl">
          <p className="eyebrow">Under the hood</p>
          <h2 className="mt-1 text-3xl">How it's built</h2>
          <p className="muted mt-3">
            React, TypeScript and Tailwind, with every automation step as a small, tested function. This demo runs in
            your browser with AI switched off; on a server, the same code calls an OpenAI-compatible API once a key is
            added.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map(([icon, title, text]) => (
            <div key={title} className="card p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-mint-soft text-brand-dark dark:bg-[#0f241a] dark:text-mint">
                <Icon name={icon} />
              </span>
              <b className="mt-3 block font-display text-lg">{title}</b>
              <p className="muted mt-1 text-[15px]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="container-page mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 text-sm dark:border-line-dark">
        <span className="muted">Lead Inbox Autopilot · built by Joshua Gamiao</span>
        <a className="font-medium hover:text-brand" href={REPO_URL}>
          Source code on GitHub →
        </a>
      </footer>
    </>
  );
}
