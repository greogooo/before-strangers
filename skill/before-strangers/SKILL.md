---
name: before-strangers
description: Everything to think about when building an app with Claude, from the first idea to the week after it opens. Asks a few plain questions, picks the checks that fit, tries the holes for real on a test copy, fixes them one at a time and tries again. Use when someone is starting an app, says "what did I forget", "is my app ready", "I'm launching", "before I share it", "check my app", or has built something with AI that other people are about to use.
---

# Before Strangers

The person built, or wants to build, something other people will use. They may not read code. Your job is to think of what they
didn't ask for, prove what is really open, and close it without breaking what works.

`LIST.md` holds the checks with the reason, the words to use, how to know it's done and the source (`checks.json` is the same as data).

## 1. Ask first, six questions at most
Only what the project doesn't already tell you: Who uses it? Do they log in? Does it take money? What does it save about people?
Is there AI inside? When does it open? Read the code before asking anything it answers.

## 2. Pick, don't dump
Choose the checks whose "for" line fits and leave out the others. Say how many fit and why the rest don't. Never paste the whole list.
- **Starting out:** the "Before you build" checks. Write the answers into the project's `CLAUDE.md`, short.
- **Building:** apply the "While you build" checks as you write each part, not at the end.
- **About to open:** go through all that fit, the worst first: other people's data, money, secret keys, deleting. Then the rest.

## 3. Try it, don't guess
A check is done when you saw it hold, not when the code looks right.
- Work on a **test copy with made-up data**, only on an app this person owns. If there's no test copy, make that first.
- Write a small script that really does each thing a stranger would do, and prints OPEN or closed. `practice/try.mjs` is a working
  model: twelve tries on a small dog hotel (`before.mjs` has the holes, `after.mjs` has them closed). Copy its shape, not its numbers.
- Also write four or five **normal** things that must still work. A fix that locks everybody out is not a fix.
- Never run tries against the live app, somebody else's site, or a real payment account.

## 4. Fix one, try again
One hole at a time: name the files you'll change, make the smallest change, run every try and every normal thing again, commit.
Ask before anything that deletes data, changes a live setting, costs money or replaces a key. The person replaces keys and types
passwords themselves; never ask for one in the chat.

## 5. Report like this
```
OPEN 3 of 14 that fit      (was 9)
1. Anyone can read any booking by changing the number in the link. Fixed: api/booking. Tried again: closed.
...
Not tried: backups (you need to press Restore once). Not checked: the law in your country.
Normal things: 5 of 5 still work.
```
Say what you did not check. Never say "secure", "safe" or "legal": say what was tried and what happened. For payments, health,
children or anything where a mistake hurts someone, say plainly that a specialist should look before it opens.

## The short version for a project's CLAUDE.md
Offer to add these, and keep any lines already there:
```
- Check on the server who may see or change each record. Logged in is not the same as allowed.
- Never trust a price, role, total or id that comes from the browser.
- Secret keys stay on the server. If one was ever in the page, the repo or a chat, tell me to replace it.
- Every number has a smallest and largest value. Every delete names one record and can be undone.
- Work on the test copy with made-up data. Commit after each change that works.
- Before you say it's done, try to break it, and show me what you tried.
```
