# REVIEW: Mil Palavras (the claude.ai artifact)

**Reviewed 2026-12-26.** Starting version `1798289854-b566`; fixed version: see *Versions* at the end.
The artifact is the product. This repo holds the rules (`FEEDBACK.md`), this record and the tests.

**For the next review:** check only what has changed since the version below, then run the regression.
Look at everything again only if the owner asks for a "full review". Decisions here are settled.

## What it is for

One learner's European Portuguese: a daily queue of spaced reviews (recognise, recall, by ear), plus
stories, readings, episodes, verbs, grammar, 3D scenes and an AI tutor, on a phone and a Mac sharing one
saved progress row.

**Main journeys:** open → do today's reviews; stop and carry on later or on the other device; meet new
words; look a word up; read or listen to a story and answer its questions; explore a 3D scene; ask Paulo;
practise a verb; back up and restore.

## Must never go wrong

1. An answered review is never lost, on either device, online or offline.
2. Opening the app changes nothing: not the count, a due date or a setting.
3. *Já sei* is trusted: never re-tested, never makes reviews (F4).
4. Card ids are append-only; merged cards never come back.
5. A right answer is accepted; a wrong one is not.
6. The Portuguese is European, and the audio says what the text says.
7. The number shown for today is the number you are given.
8. A backup can always be made and restored.
9. No secret key in the page; nothing private in this repo.
10. All text is readable in light, dark and night, on phone and Mac (F6, F14, F15).

## Covered

Logic and scheduling, sync with two devices, all built-in Portuguese (cards, drills, stories, readings,
lab), audio against text, grading, every screen and session on phone and Mac in three themes and both
languages, 17 3D scenes and 10 picture stories, speed, privacy, security, hosting and limits.
Separate reviewers then tried to disprove each Major finding and to break each fix.

**Speed** (4x slowed processor): first paint 1.7 s, next card 44 ms, saving 20 ms.

**Not checkable from here:** a real phone or Mac, iOS Safari, sound by ear, microphone scoring, real
screen readers, real download times, the source of the connector.

## Fixed

| | What was wrong | Test |
|---|---|---|
| Critical/Major | Reviews done offline on one device were overwritten by the other's next save | `two.cjs A` |
| Major | Reopening did not send reviews the account lacked | `two.cjs B` |
| Major | After a failed first connection the app never synced again until reloaded | `two.cjs C` |
| Major | Work from the other device was not fetched after leaving a session | `two.cjs D` |
| Major | "All" stopped at 100 cards; "done today" counted cards never answered | `new.cjs` |
| Major | Backup and restore boxes were hidden inside a closed section | `new.cjs` |
| Major | Right answers refused (cards with dashes or "…", some drills) | `t20.cjs` |
| Major | A story quiz said "Correct" with a wrong answer in it | `t20.cjs` |
| Major | In Portuguese-only mode the answer to some questions was invisible | `ux.cjs` |
| Major | A background sync restarted the story or cleared the search you were in | `ux.cjs` |
| Major | Paulo: could hang for ever, lost your typing, "checked" shown when it wasn't | `ux.cjs` |
| Major | 3D scenes: answer captioned during listening questions; wrong "são um euro", "isso é os"; voice went on after leaving; unreadable clock; cut-off speech bubbles; tiny tap targets | `lab/lab.cjs a`–`f` |
| Minor | Same word again the same day after two offline devices; "Again" losing to "Good" in a tie; streaks and finished stories not joined; saving did not resume after storage was full; privacy page; slow dictionary; contrast of the small label on feed cards; "O Paulo manda" gave away its answer; a disputed answer now says so in Portuguese too | `new.cjs`, `drill.cjs`, `last.cjs`, crawl |

## Decisions (do not re-open)

- *Já sei* stays exactly as it is (F4). The day's number stays as the owner left it (F13).
- Words still shown in Portuguese with English help; no redesign, no new features in a review.
- Database access rules and the publishable key in the page are correct as they are.

## Known and accepted (Minor)

- "Erase all" can be undone by a second device that is used the next day before syncing.
- A clock set a day fast uses up new words early for two days.
- Episode transcripts from number 10 on have little English.
- Story h10 line 6 ("Que giras!") still has the old recording. Episodes 12 and 33 each contain one wrong
  spoken line (needs a paid re-recording).
- 3D scenes: the coffee cup in the café is still easy to miss on a phone; a question can score more than once; a failed download needs a reload; the first scene can go
  blank after opening about 17 in one visit.
- Back goes up one place, not always to the previous scroll position. Daily text and word lookup have no
  time limit of their own.

## Waiting on the owner

Nothing.

Leftover episode pieces: 664 files (446.6 MB) deleted on 2026-12-26 through a one-time `cleanup-episode-parts` function, now switched off. The 3 `mp-pod4-pN` files match no finished episode and were kept.

Decided on 2026-12-26: microphone **yes** (done). Re-recording the lines in episodes 12 and 33 **no**, minor; don't ask again.

## Running the tests

```bash
cd tools/artifact            # put app.html, state.json (a copy), lab/, historias/, audio/ here first
THREE_DIR=/path/to/three/package bash regression/run.sh       # about 4 minutes, all "exit 0"
for t in light dark night; do node legibility-audit.cjs $t; done
for s in A B C D E F; do bash suite.sh $s; done; python3 report.py
```

None of those inputs may be committed: `state.json` is private and this repo is public.
The tests use a pretend account and never touch the real one.

## Versions

| Date | Version | Notes |
|---|---|---|
| 2026-12-26 | `1798289854-b566` | reviewed |
| 2026-12-26 | `1798294259-249c` | all fixes above |
| 2026-12-26 | `1798294736-9fd2` | F17–F19: meaning on card backs, clearer demonstratives, Duarte for ten unrecorded answers |
| 2026-12-26 | `1798310116-cf14` | Microphone allowed; asked for from a tap (F21) |
| 2026-12-26 | `1798316603-d27b` | "Fix today's tricky ones": an activity made from the day's Hard and Again cards (F22) |
| 2026-12-26 | `1798324594-cf02` | Tricky ones: one topic at a time, each word labelled Again or Hard (F23) |
| 2026-12-28 | `1798448635-67ff` | After a missed day: streak reads 0, tricky ones still offered for a week (F24) |
| 2026-12-29 | `1798582792-3be4` | Real sentences instead of grammar labels on 57 cards; missing literal readings added (F25, F26) |
| 2026-12-31 | `1798675718-7e4f` | Your tricky words: one standing list, 8 a round (F27) |
