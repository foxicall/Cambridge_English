# SpeakUp verification

This report describes the first release of the speaking tutor. It records checks against the Next.js production server and a second, local-only Vite build served under `/Cambridge_English/`. Re-run the commands in [README.md](README.md) after changes.

## What ran

- `npm run lint`, `npm run typecheck`, `npm test` (36 tests), `npm run build` and `npm run test:e2e` (20 tests) passed. The production dependency audit found no known vulnerabilities.
- `npm run build:static` and `node tests/static.mjs` passed. The static client made no API requests during the subpath smoke test.
- Headless Chromium completed all nine mocks with typed inputs. It checked HTTP and console errors on home, practice, progress, vocabulary, Flyers, KET and PET. The API tests checked missing configuration and intercepted provider responses. The server returned a configuration flag and a controlled 503 for a valid session request without a key.
- The production server listened on all IPv4 interfaces on port 3000. Both localhost and the machine's network address returned HTTP 200.
- The only repository specification in `docs/` was [SPEAKING_TUTOR.md](docs/SPEAKING_TUTOR.md). Its park transfer activity, mock format, evidence rules, optional sources, interaction design, local privacy, habit recommendations and static build are mapped below. The full Flyers profile uses the handbook's five panels. Quick practice uses four. A worked card example precedes five facts per role.
- The application uses generated illustrations, realistic synthetic B1 photo prompts and synthetic British audio. There is no recording of an actual child in the repository.

## Limits

The live OpenAI service was unavailable without a configured key. Tests used synthetic microphone input, simulated Realtime events and intercepted HTTP responses. An attempted local WebRTC connection produced no ICE candidates in the cloud browser. Provider latency, speech accuracy, remote barge-in and pronunciation quality remain unverified. Automated accessibility checks cover selected states, not a certification. Test with assistive technology, actual devices, a supervised child and approved adult test audio before wider release. The examiner notes were reviewed, but YouTube denied access to the demonstration videos. The links remain optional. Permanent hosting was not provisioned.

## 50-item checklist

Checked rows passed the indicated local checks. Open rows identify an external verification still needed or a limit on what the evidence supports. Each path is relative to the repository root.

| # | Requirement | Implementation | Evidence |
|---|---|---|---|
| 1 | Three tracks | `src/lib/exam.ts` | Checked all three schedules and nine complete typed mocks |
| 2 | Six real differences | `src/components/illustrations/Differences.tsx` | Checked all 18 contrasts and child-only mock scenes |
| 3 | Exchange roles | `src/data/exams/flyers.json`, `src/lib/exam.ts` | Checked both five-fact cards, intent and hidden answers |
| 4 | Story | `src/components/illustrations/Stories.tsx` | Checked four quick and five full panels, title, speakers and enlargement |
| 5 | Adaptive personal questions | `src/lib/exam.ts` | Checked five familiar questions per Flyers set and follow-up branching |
| 6 | Key interview and partner | `src/data/exams/key.json`, `src/components/illustrations/Tiles.tsx` | Checked partner role changes and five choices |
| 7 | Preliminary parts | `src/data/exams/preliminary.json`, `src/components/stage/session.ts` | Checked photo, timer, decision and follow-up turns |
| 8 | Nine sets and quick drills | `src/app/practice/page.tsx`, `tests/exam.test.ts` | Checked all sets and each part's short drill |
| 9 | Criteria | `src/lib/scoring/rubric.ts`, `src/lib/server/assessor.ts` | Open for live audio review. Checked practice criteria and missing evidence. Scores have no official standing |
| 10 | Three tiers | `src/components/stage/session.ts`, `src/lib/exam.ts` | Checked rephrase, choice and starter progression. Practice starts help after 6.6 seconds of waiting |
| 11 | WebRTC and barge-in | `src/lib/voice/realtime.ts`, `src/app/api/realtime/session/route.ts` | Open for live service. Simulated data channel and cancellation tested |
| 12 | Hands-free and push-to-talk | `src/lib/voice/index.ts`, `e2e/stage.spec.ts` | Checked both with synthetic audio and track cleanup |
| 13 | British voice and speed | `src/lib/voice/speech.ts`, `src/lib/voice/library.json` | Checked bundled clips and three rates. Live provider voice unverified |
| 14 | Recasting | `src/lib/scoring/local.ts`, `src/app/api/examiner/route.ts` | Open for live recasts. Local responses and HTTP contract checked |
| 15 | Live captions | `src/components/stage/index.tsx`, `src/lib/voice/realtime.ts` | Open for live transcription. Simulated deltas and caption controls checked |
| 16 | Slow replay | `src/components/stage/session.ts` | Checked R, replay and independent evidence handling |
| 17 | Starters and vocabulary | `src/components/stage/index.tsx` | Checked H and hidden mock hints |
| 18 | Private recording and review | `src/lib/voice/audio.ts`, `src/components/insights/Report.tsx` | Checked memory-only WAV capture, player and summary privacy |
| 19 | Child safety | `src/lib/server/persona.ts`, `src/lib/server/assessor.ts` | Open for live safety review. Boundaries and server-owned task context reviewed |
| 20 | Microphone and recovery | `src/lib/voice/index.ts`, `src/app/api/stt/route.ts`, `src/app/api/tts/route.ts` | Open for real network recovery. Tested two-second check, denial and simulated HTTP recovery |
| 21 | Home | `src/app/page.tsx`, `src/components/ParkLesson.tsx` | Checked level selection and one-tap park prompt. Child comprehension awaits supervised testing |
| 22 | Focused stage | `src/components/Exam.tsx`, `src/components/stage/index.tsx` | Checked isolated layout and part progress |
| 23 | Reactive orb | `src/components/stage/stage.css`, `src/lib/voice/audio.ts` | Checked signal handling and roughly 60 animation callbacks per second in a Chromium sample |
| 24 | Touch controls | `src/app/globals.css`, `src/components/illustrations/Pictures.module.css` | Checked 48px minimum controls in sampled routes and illustration layouts |
| 25 | Celebrations | `src/components/stage/stage.css`, `src/components/insights/insights.module.css` | Checked completion states and motion override |
| 26 | Highlighting | `src/components/illustrations/index.tsx`, `src/components/illustrations/Zoom.tsx` | Checked object selection, panels, enlargement and Escape |
| 27 | Modes | `src/app/page.tsx`, `src/components/stage/session.ts` | Checked timing, coaching visibility and deferred feedback |
| 28 | Typography | `src/app/globals.css` | Checked local fonts, 1.6 body spacing and text scaling |
| 29 | Responsive layouts | `src/app/home.css`, `src/components/stage/stage.css` | Checked widths from 320 to 1440px and selected views at 200% text |
| 30 | Pause and exit | `src/components/stage/index.tsx`, `src/components/ParkLesson.tsx` | Checked pause, resume, microphone release and warm-up checkpoint |
| 31 | Reports | `src/components/insights/Report.tsx` | Checked shields, bands and feedback-only cases. Limited samples can yield fewer strengths |
| 32 | Sentence comparisons | `src/lib/server/assessor.ts`, `src/components/insights/Report.tsx` | Open for live upgrades. Actual utterances paired with examples locally, up to five when available |
| 33 | Vocabulary and pronunciation | `src/lib/scoring/local.ts`, `src/lib/server/assessor.ts` | Open for live pronunciation. Checked three suggestions and no pronunciation marks from text |
| 34 | Shadowing | `src/components/insights/Playback.tsx` | Checked practice recording and replay with synthetic input |
| 35 | Parent insights | `src/app/progress/page.tsx`, `src/components/SkillHistory.tsx`, `src/lib/habits.ts` | Checked trends, recommendations, time, independent attempts and override |
| 36 | Print | `src/components/insights/insights.module.css` | Checked print media on restored reports |
| 37 | Streak and warm-up | `src/lib/progress.ts`, `src/app/practice/page.tsx` | Checked five-minute calendar streak and transfer exercise |
| 38 | Personal word bank | `src/app/vocabulary/page.tsx` | Checked flashcard navigation and bundled word playback |
| 39 | Portable data | `src/lib/store.tsx`, `src/lib/progress.ts` | Checked export, valid and invalid import, reset and privacy |
| 40 | Profiles | `src/components/Header.tsx` | Checked three-profile limit, nickname, target, switch and deletion |
| 41 | Contrast | `src/app/globals.css` | Checked axe scans and key ratios. Body 14.85 to 1, muted 6.04 to 1, primary 7.44 to 1, contrast primary 11.66 to 1 |
| 42 | Keyboard | `src/components/stage/index.tsx`, `e2e/stage.spec.ts` | Checked keyboard routes, Space, R, H and Escape |
| 43 | Semantics and announcements | `src/components/Header.tsx`, `src/components/stage/index.tsx` | Open for manual screen-reader testing. Axe and live-region checks passed |
| 44 | Accessibility settings | `src/components/Header.tsx` | Checked all four preferences with the keyboard |
| 45 | Text alternative | `src/components/stage/session.ts`, `src/lib/retell.ts` | Checked complete typed mocks and separately labelled retelling |
| 46 | Strict TypeScript and Zod | `tsconfig.json`, `src/lib/server/http.ts`, `tests/api.test.ts` | Checked strict types, five route contracts, limits, errors and secret isolation |
| 47 | Functional integration | `e2e/audit.spec.ts`, `e2e/insights.spec.ts`, `e2e/stage.spec.ts` | Open for live service. All local browser flows passed. No production dependency on test doubles |
| 48 | Server configuration | `.env.example`, `src/app/layout.tsx`, `render.yaml`, `vercel.json` | Checked no-key guidance. Hosting configs supplied, deployment untested |
| 49 | Automated verification | `tests/exam.test.ts`, `tests/scoring.test.ts`, `tests/api.test.ts`, `package.json` | Checked lint, strict typing, 36 unit tests and production builds |
| 50 | Runtime audit | `playwright.config.ts`, `e2e/audit.spec.ts`, `tests/static.mjs` | Checked core routes in Chromium, 20 production browser tests and static subpath smoke test |

## Release file list

Output of `git ls-files` for this release.

```text
.env.example
.gitignore
AGENTS.md
README.md
VERIFICATION.md
docs/SPEAKING_TUTOR.md
e2e/audit.spec.ts
e2e/insights.spec.ts
e2e/stage.spec.ts
eslint.config.mjs
index.html
next.config.ts
package-lock.json
package.json
playwright.config.ts
postcss.config.mjs
public/adventures.webp
public/mark.svg
public/painting.webp
public/picnic.webp
public/robot.webp
public/speech/00662276c96e.bin
public/speech/0ecc1446d152.bin
public/speech/0ecf863e0233.bin
public/speech/19d740ae122c.bin
public/speech/1f0c19759e96.bin
public/speech/1fad2cd2d77b.bin
public/speech/23caf070add7.bin
public/speech/26eb198239cf.bin
public/speech/3444572e0608.bin
public/speech/34da7241e935.bin
public/speech/35cdc78be4f4.bin
public/speech/3a28f7f97500.bin
public/speech/3c15bfde30a7.bin
public/speech/4091a330f541.bin
public/speech/4229b54159ab.bin
public/speech/44005273bf24.bin
public/speech/45b42ae5d5d6.bin
public/speech/47bcb6544267.bin
public/speech/52805bb7d045.bin
public/speech/55556b7701b0.bin
public/speech/5fa5f91fb349.bin
public/speech/61d1ba3a039b.bin
public/speech/6b502043617a.bin
public/speech/70c8fa7e6820.bin
public/speech/70f3ef162a7b.bin
public/speech/74a03b2af3ca.bin
public/speech/76e256231c7b.bin
public/speech/7738b947d041.bin
public/speech/7c8fd3cfedc2.bin
public/speech/80a1e33c5686.bin
public/speech/916017e4f8cf.bin
public/speech/95b986b0778e.bin
public/speech/9616f93e7462.bin
public/speech/99b86bae952f.bin
public/speech/9b6603fbe84f.bin
public/speech/CREDITS.txt
public/speech/af26acc55c09.bin
public/speech/b2d6533506b4.bin
public/speech/c2fe1fae5d37.bin
public/speech/d5b0ff50025f.bin
public/speech/d70c9daac8c5.bin
public/speech/da0eb5624d9d.bin
public/speech/dd7d718384ed.bin
public/speech/e2a5a53c41e0.bin
public/speech/ed4bb5de018d.bin
public/speech/efc9be5da483.bin
public/speech/f1a5c107f27c.bin
public/speech/f271ab463428.bin
public/speech/f3a7d6025202.bin
public/speech/fe00e6151e74.bin
render.yaml
scripts/voice/generate.py
scripts/voice/prompts.ts
src/app/api/evaluate/route.ts
src/app/api/examiner/route.ts
src/app/api/realtime/session/route.ts
src/app/api/stt/route.ts
src/app/api/tts/route.ts
src/app/exam/[level]/page.tsx
src/app/globals.css
src/app/home.css
src/app/icon.svg
src/app/layout.tsx
src/app/page.tsx
src/app/practice/page.tsx
src/app/practice/practice.css
src/app/progress/page.tsx
src/app/vocabulary/page.tsx
src/components/Exam.tsx
src/components/Header.tsx
src/components/ParkLesson.tsx
src/components/SkillHistory.tsx
src/components/illustrations/Differences.tsx
src/components/illustrations/Drawing.tsx
src/components/illustrations/ParkScene.tsx
src/components/illustrations/Pictures.module.css
src/components/illustrations/Stories.tsx
src/components/illustrations/Tiles.tsx
src/components/illustrations/Zoom.tsx
src/components/illustrations/assets.ts
src/components/illustrations/index.tsx
src/components/insights/Playback.tsx
src/components/insights/Report.tsx
src/components/insights/Resources.tsx
src/components/insights/history.ts
src/components/insights/insights.module.css
src/components/insights/sources.json
src/components/insights/useReviewAudio.ts
src/components/park.css
src/components/stage/index.tsx
src/components/stage/session.ts
src/components/stage/stage.css
src/data/exams/flyers.json
src/data/exams/key.json
src/data/exams/preliminary.json
src/lib/exam.ts
src/lib/examRoute.ts
src/lib/habits.ts
src/lib/progress.ts
src/lib/retell.ts
src/lib/scoring/index.ts
src/lib/scoring/local.ts
src/lib/scoring/rubric.ts
src/lib/scoring/schema.ts
src/lib/server/assessor.ts
src/lib/server/http.ts
src/lib/server/persona.ts
src/lib/store.tsx
src/lib/types.ts
src/lib/voice/audio.ts
src/lib/voice/index.ts
src/lib/voice/library.json
src/lib/voice/library.ts
src/lib/voice/network.ts
src/lib/voice/realtime.ts
src/lib/voice/speech.ts
src/static/Image.tsx
src/static/Link.tsx
src/static/main.tsx
src/static/navigation.ts
tests/api.test.ts
tests/exam.test.ts
tests/habits.test.ts
tests/history.test.ts
tests/progress.test.ts
tests/scoring.test.ts
tests/static.mjs
tests/voice.test.ts
tsconfig.json
vercel.json
vite.config.ts
```
