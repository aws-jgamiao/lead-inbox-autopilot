import type { LeadInput } from '../ai/index.ts';

/** One-click examples for the contact form. */
export const SAMPLE_MESSAGES: (LeadInput & { kind: string })[] = [
  {
    kind: 'Urgent',
    name: 'Maria Santos',
    email: 'maria@brightcafe.example',
    message:
      "Our online ordering page is down and customers can't check out. Can someone help ASAP? We lose sales every hour.",
  },
  {
    kind: 'Sales',
    name: 'Daniel Reyes',
    email: 'dan@fitloop.example',
    message:
      "Hi! We're interested in a mobile app for our gym members. Could you send a quote and a rough timeline? Budget is flexible.",
  },
  {
    kind: 'Support',
    name: 'Aiko Tanaka',
    email: 'aiko@mail.example',
    message: "Hello, how do I reset my password? The reset link in my email doesn't seem to work.",
  },
  {
    kind: 'Spam',
    name: 'Top SEO Agency',
    email: 'promo@seo-boost.example',
    message: 'Guaranteed rank #1 on Google! Buy 5,000 backlinks today, click here for this limited promotion.',
  },
];

/** Leads that are already in the inbox when the demo opens (minutes ago, message). */
export const SEED_LEADS: (LeadInput & { minutesAgo: number })[] = [
  {
    minutesAgo: 190,
    name: 'Paolo Cruz',
    email: 'paolo@urbanbuild.example',
    message: 'Looking for a developer to build a booking website for our studio. What would it cost?',
  },
  {
    minutesAgo: 150,
    name: 'Grace Lim',
    email: 'grace@mail.example',
    message: 'I was charged twice on my last invoice, can you check my account?',
  },
  {
    minutesAgo: 95,
    name: 'Win Big Today',
    email: 'noreply@prize.example',
    message: 'You are the winner of a free money promotion, click here to claim.',
  },
  {
    minutesAgo: 40,
    name: 'Ben Ocampo',
    email: 'ben@freshbox.example',
    message: 'App checkout is broken since this morning, customers keep getting an error.',
  },
];
