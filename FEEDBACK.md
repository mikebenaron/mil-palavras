# Learner feedback → standing rules

Every piece of feedback from the app's owner becomes a rule here. **Before any
change to the app (the claude.ai artifact or this repo), check it against every
rule below.** When new feedback arrives, add an entry: what was reported, the
rule it implies, and where the rule is enforced or checked. Never delete a rule;
mark it superseded if the owner changes their mind.

The live product is the claude.ai artifact *Mil Palavras* (edited via Claude
Chat and Claude Code). The repo is secondary, but these rules apply to both.

| # | Date | What was reported | Standing rule | Enforced / checked by |
|---|---|---|---|---|
| F1 | 2026-12-26 | "I only care about the artifact right now." | The artifact is the product. Fixes land there first; repo work is secondary unless asked. | Process |
| F2 | 2026-12-26 | "I have 122 waiting in review; I'll use that as my baseline." | A change must not alter the day's count (reviews + new) unless that is its purpose. Measure the count before and after on a copy of real progress and report any difference with the reason. | Pre-release check on `state.json` copy |
| F3 | 2026-12-26 | Marked *gosto da praia* Easy, expected ~6 months, but felt it had been seen recently; "seeing a lot of repeat words". | The same word must not resurface within a few days through another skill/direction. Easy on a known word must push it far out. Sibling skills of one word are spaced (`SK_SPACE = 3`), and a correct Recall answer credits the near-due Recognise review. | `fdBury`, `SK_SPACE`, recall credit (`p303`); 21-day simulation |
| F4 | 2026-12-26 | "Já sei" — "I only select this if I truly know it… I don't want to see it again; it's noise and creates massive reviews." | **Já sei is trusted as-is.** Never add a check, quiz or re-test to it, and never let it generate reviews. | Do not change; any proposal touching Já sei is rejected up front |
| F5 | 2026-12-26 | Agreed: no Easy on a word's first ask. | First exposure offers Again/Hard/Good only; a first-ever Easy is graded Good. | `gFirst`, `fdFirstAsk`, `grade` (`p305`) |
| F6 | 2026-12-26 | "I've certainly noticed some UI improvements necessary." | Every screen is checked in light, dark and night themes, English labels, contrast and focus; toasts must sit above the nav. | Visual pass with screenshots each release |
| F7 | 2026-12-26 | Asked for duplicate cards to be merged "as suggested". | Merging never loses history (keeper keeps its own record, takes the other's only where it has none) and a sync from an older copy must never resurrect a merged card. Deck cards are retired, never removed (append-only). | `DUP_MERGE`, `dedupeCards` on load + after sync |
| F8 | 2026-12-26 | Asked for wrong word classes to be fixed. | Whole sentences are `expressao`, never `verbo`; numbers are `numero`; class must match the headword. Check new custom cards too. | `DUP_EDIT` class fixes |
| F9 | 2026-12-26 | Asked for the pronunciation-guide style to be settled. | Respellings follow CLAUDE.md, **always include the article** when the headword has one (`oo`, `ah`, `oosh`, `ash`; `ooz`/`az` before a vowel), write closed o as **OHR** and open o as **AWR**, final -em as "ay (nasal)", -ão as "ow (nasal)", single n before consonants. | `p601_ipa.py`; re-run its counts on new content |
| F10 | 2026-12-26 | Asked for corrected lines to be re-recorded. | Audio must say exactly what the text says. Whenever text that has a recording changes, re-record it (Duarte) or route it to fresh Duarte audio; list any line still mismatched. | `REC_STALE` in the artifact; story line h10 l6 ("Que giras!") still has the old take |
| F11 | 2026-12-26 | "When I open it on Mac it opens like a phone." Then: "build a super sexy and neat desktop layout." | Windows of 760×560 and up get the desktop shell: sidebar, wide card, today and word details beside it (from 1120 wide), multi-column lists, dialogs instead of bottom sheets, keys. **Every new screen is checked at 390×844, 900×760, 1280×720 and 1440×900**, and a desktop change must leave the phone layout identical. The details beside a card never show before the answer. A new place needs a sidebar home (`DK_HOME`) or it shows no nav (`DK_NAV_ON`). | `<style id="desk">` and the "Desktop" script block in the artifact (`p701_desktop.py`); element-by-element phone comparison with the previous version, 24 screens × 3 sizes |
| F12 | 2026-12-26 | "Make sure any feedback feeds back into Git… so we're always checking across all areas of the app." | This file exists; every feedback gets an entry and every change is checked against it. | CLAUDE.md pointer |
