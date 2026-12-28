# Before Strangers

Your app works when you use it. This is for the day somebody else does.

Forty-one things to ask Claude for when you build an app with AI: what to settle before you start, what to check while you build,
what to try the night before, and what to have ready once it's open. Each one has the exact words to say and a way to know it's done.

- **On your phone:** open the web page, tap what your app does, and copy your own list. Nothing you tap is sent or saved.
- **In Claude Code:** the `before-strangers` skill picks the checks that fit, tries the holes for real on a test copy, fixes them one
  at a time and tries again.
- **To see it happen:** a small practice app with twelve holes left in on purpose.

## Break the practice app
It's a dog hotel. It runs on your own computer only, with made-up guests. You need [Node](https://nodejs.org) 20 or newer.
```
cd skill/before-strangers/practice
node try.mjs before
node try.mjs after
```
The first run books minus three nights and gets a bill of minus 120 dollars, reads a stranger's booking, signs up as the manager and
guesses a PIN. We got in twelve times out of twelve. After the fixes: none of the twelve, and the five normal things still worked
(28 December 2026, Node on Windows). We put the holes there ourselves, so that number says nothing about your app.
Never put the practice app online.

## Install the Claude skill
Copy the folder `skill/before-strangers` into `~/.claude/skills/` (every project) or `.claude/skills/` (one project). Then say:
"What did I forget?" or "Is my app ready for strangers?"

## What it does not do
It doesn't make an app secure or legal, and a clean run is not proof. It looks for common mistakes, not every mistake. Privacy and
consumer law differ by country: it tells you what to ask, not what the law says. If your app handles payments, health or children,
have a specialist look before it opens. Only try these things on an app you own.

## Where the checks come from
27 of the 41 link to the page they come from: OWASP, Supabase, Stripe, Apple, Google, GitHub, the FTC, the W3C and Anthropic's own
documentation, read in December 2026. The other 14 are our own experience, and say so. The whole list: [LIST.md](skill/before-strangers/LIST.md).

From the Ask Claude series by @builtwitharrol. Not made by or affiliated with Anthropic or any company named here. MIT licence.
