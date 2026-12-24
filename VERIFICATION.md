# SpeakUp verification

This report describes the six-level speaking tutor. It records checks against the Next.js production server and a second, static Vite build served under `/Cambridge_English/`. Re-run the commands in [README.md](README.md) after changes.

## Google Play and family plans

The [100-item release checklist](docs/google-play-100.zh-Hant.md) identifies the first 50 engineering and design deliverables. The remaining items include operational, merchant, account recovery, privacy, device, signing and review work.

- The family plans revision passed `npm test` (156 tests, including 23 plan and billing tests), `npm run lint`, `tsc --noEmit`, Next production, Pages and Play web builds. The production host returned HTTP 200 on 13 paths including the six exam levels, plans, privacy and web billing status. The Play verification readiness endpoint intentionally refuses checkout without configuration.
- `node tests/plan-flows.mjs` used Chromium with simulated Google Play messages and web provider status. It covered the parent confirmation, pending orders, restoration, management, inactive states, price display, blocked redirects, a forged success URL and a free lesson. The Pages preview made no payment requests. English and Traditional Chinese layouts fit at 320, 390, 768 and 1440 CSS pixels with text up to 200%. Checks covered high contrast, keyboard selection, dialog dismissal and focus restoration. An axe scan of the main preview found no violations of the selected WCAG A/AA rules.
- `node tests/static.mjs` and `node tests/static-update.mjs` passed. Existing installations can update from the menu without deleting local progress. The Android installation has separate storage. The Android web build also completed a simulated offline recognition exercise in Chromium.
- All four Android unit tests, release lint and the unsigned release build passed. The [Android verification procedure](android/README.md) matched all 567 packaged web assets byte for byte against `dist-play/`. Compressed base entries occupied 48,225,503 bytes. The Play Console download size remains to be measured. The default bundle has billing disabled. No merchant, physical phone, licence-tester purchase, signed upload or Play review was used. The web checkout only accepts sandbox credentials. Pricing examples remain unapproved.

## Earlier speaking practice checks

These results document the preceding tutor revision. The family plans checks above cover this release.

- `npm run lint`, `npm run typecheck`, `npm test` (133 tests), `npm run build` and `npm run test:e2e` (96 tests) passed.
- `npm run build:static` and `node tests/static.mjs` passed. The static client made no API requests during the subpath smoke test. The start URL and scope in the web app manifest resolved to the repository path and both home-screen icons decoded at their declared sizes.
- Headless Chromium completed all 34 numbered mocks and six mixed mocks with typed inputs. It checked HTTP and console errors on home, practice, progress, vocabulary, Flyers, KET, PET, FCE, CAE and CPE. The API tests checked missing configuration and intercepted provider responses. The server returned a configuration flag and a controlled 503 for a valid session request without a key.
- `npm run test:bank-browser` completed all 200 single-part practices and 1,044 typed turns on the static build at 360 pixels. Checked visuals, horizontal fit, response errors, browser errors, individual feedback cards, report turns and saved observations. In a separate phone emulation run on Next.js, new MP3 prompts decoded for all six tracks. The static build warns about the size of the speech index. The index loads on demand and the browser fetches audio packs as needed.
- The production server listened on all IPv4 interfaces on port 3000. Both localhost and the machine's network address returned HTTP 200.
- [SPEAKING_TUTOR.md](docs/SPEAKING_TUTOR.md) governs warm-up transfer, the Flyers paper format, independent practice evidence, optional grown-up resources, private feedback and accessibility.
- [cambridge-speaking-exam-rules.md](docs/cambridge-speaking-exam-rules.md) supplies level names, public routes, speaking parts, model handovers, clocks and criteria to the application through the generated rules file. The build syncs them and tests check the document against the generated file and all 34 sets.
- [youtube-qbank-sources.md](docs/youtube-qbank-sources.md) indexes 12 official samples and 12 independent preparation lessons. Each activity has a reference ID. The bank uses all 24 sources. The review used player titles, channel credits, examiner reports and indexed lesson descriptions. Full playback and captions were unavailable.
- The application uses generated illustrations, realistic synthetic B1 photo prompts and synthetic British audio. There is no recording of an actual child in the repository.

## Pronunciation and mobile audio

- [pronunciation-reference.md](docs/pronunciation-reference.md) maps 14 skills to reviewed exercises and YouTube links. `tests/pronunciation.test.ts` verifies the documentation and app lookup. The source check covered title and channel metadata, selected BBC lesson transcripts and Cambridge examiner material. No complete YouTube viewing or caption review is claimed.
- The Gemini transcription, vocabulary, live, route and scoring tests cover verbatim word times, English language hints, trusted scenario terms, 16 kHz PCM, single-use credentials and both Gemini 4 scorers. Mocked responses exercise all six rubrics and the evidence checks. The static educator test uses synthetic audio, a temporary fake key and intercepted Google responses in Chromium. It checks consent, both connection probes, key storage and removal, model selection, recording, turn and report scores, lesson mapping and local mode.
- Live checks used synthetic British speech. Gemini Transcribe 1 returned all eight words of “In my picture, a dolphin is swimming past.” with word times. Gemini Transcribe Live 1 produced interim and final captions. Gemini 4 Hydrogen encountered HTTP 503 and timeouts. Gemini 4 Neon returned HTTP 429 for the test project. Selecting Gemini Helium allowed a real turn review and a full rubric with audio evidence for pronunciation. The browser retry test reused the original transcript after an injected scoring error. These checks establish connectivity and data flow. Accuracy on children’s speech remains unmeasured.
- Learner microphone checks cover clipping at the start and end of a turn, fallback recorder types, quiet recordings and optional on-device speech hints. Recognition accuracy can vary by device, language pack and acoustic conditions.
- The learner app has no Gemini submission flow. `tests/listener.test.ts` and `e2e/park.spec.ts` check local playback, listener confirmation, rating, revision, removal, updated average and restored practice focus. `e2e/microphone.spec.ts` checks the three-second test, RMS bar, playback, consent errors, cancellation and track release. Input was simulated in Chromium. Physical Android Chrome and iOS Safari remain unverified.

## Instant feedback and reports

| Check | Files | What it verifies |
| --- | --- | --- |
| Turn and session APIs | `tests/scoring.test.ts`, `tests/api.test.ts` | Six rubrics in practice and mock mode, safe local fallback, no missing turn scores for usable answers, rejected payloads, transcript quotes, corrections, provider failures and no pronunciation inferred from text |
| Private reports | `tests/history-feedback.test.ts`, `e2e/scoring.spec.ts`, `e2e/insights.spec.ts` | Immediate feedback, retry history, hearing the model, shadowing, expanding closed turns in print, reopening approved examples, trend filters and removing speech and free text from backups |
| Session flow | `e2e/park.spec.ts`, `e2e/stage.spec.ts`, `e2e/bank-paper.spec.ts`, `tests/qbank-browser.mjs` | Typed and simulated spoken turns, deferred feedback in a mock or an unfinished story and the report for each activity |

## Question bank and speech upgrade

| Area | Files | Evidence |
| --- | --- | --- |
| Illustrated question bank | `tests/qbank.test.ts`, `tests/bank-art.test.ts`, `tests/gallery.test.ts`, `tests/flyers-art.test.ts` | 200 unique activities with 514 main-task picture and card placements. See [counting details](README.md#question-bank). Tested level loading, prompts, models, vocabulary, artwork, references, rotation and valid saved history. |
| Mobile practice | `tests/qbank-browser.mjs`, `e2e/bank-browser.spec.ts`, `e2e/bank-paper.spec.ts`, `e2e/flyers.spec.ts` | Checked filters, keyboard paging, 200% text, 60 visible contrasts, activity selection, mixed papers and progress. The static browser test enters 1,044 answers at 360 pixels and checks the resulting reports. |
| Level floor and selection | `tests/drills.test.ts`, `src/lib/examRoute.ts`, `src/lib/drills.ts`, `src/data/exams/drills.json` | Only A2 Flyers, KET, PET, FCE, CAE and CPE. Tested 162 unique questions, all 54 level and topic combinations, rotation and saved history. |
| Six complete tracks | `src/data/exams/`, `tests/exam.test.ts`, `tests/rules.test.ts`, `tests/scoring.test.ts` | Ten, eight, six, four, three and three sets respectively, with 653 full practice turns. Checked phase changes, individual turn lengths and whole-performance requirements. |
| CAE and CPE visuals | `src/components/illustrations/HigherTasks.tsx`, `tests/higher-art.test.ts`, `e2e/stage.spec.ts` | Checked three-scene choice, decision diagrams, progressive reveal of four images, topic cards and separate reading time. |
| Artwork | `src/components/illustrations/MoreDifferences.tsx`, `src/components/illustrations/MoreStories.tsx`, `src/components/illustrations/Scenes.tsx`, `tests/scenes.test.ts` | Verified all ten Flyers scene pairs and story sequences, illustrated discussion tiles, six B1 scenes and four pairs for B2 comparison. The first three B1 sets also offer synthetic photos. |
| Realtime and retry | `tests/realtime.test.ts`, `tests/api.test.ts`, `src/lib/voice/transcribe.ts` | Simulated an input stream, late events, exact final transcript, manual commit, connection loss, English hints and WebM/MP4 fallback. Invalid STT input returned 400. |
| Android microphone check | `src/components/MicCheck.tsx`, `src/lib/voice/audio.ts`, `src/lib/voice/levels.ts`, `e2e/microphone.spec.ts` | Chromium at 360 × 616 with Pixel emulation. Delayed permission and quiet speech passed. Checked live meter visibility, explicit silence guidance, cancellation, retry, worklet fallback, hands-free recording and playback data. Tested both screens with a delayed synthetic spoken clip as Chromium’s audio input. Physical Android hardware remains unverified. |
| Recovery after microphone access | `src/lib/voice/audio.ts`, `src/lib/voice/track.ts`, `src/lib/voice/recorder.ts`, `e2e/microphone.spec.ts` | Reproduced the startup error by preventing Web Audio from attaching to a live track. Verified direct track input and local MediaRecorder decoding independently, including a moving meter, an audible WAV and playback with no uploads. Tested one retry with a new stream, silence, cancellation and release when audio stops mid-check. |
| Browser recognition | `src/lib/voice/recognition.ts`, `src/components/ParkMicrophone.tsx`, `e2e/park.spec.ts`, `e2e/stage.spec.ts` | Simulated interim and final results, adult opt-in and provider failure. Tested meter, mic release, local review, self-correction and absence of stored transcripts. |
| Private coaching | `src/lib/scoring/recast.ts`, `src/app/api/examiner/route.ts`, `src/components/insights/Report.tsx` | Checked that examiner input retains exact recognised words, upgrades preserve meaning and saved summaries strip original speech. |
| Bundled prompts | `scripts/voice/prompts.ts`, `tests/voice.test.ts` | Verified pack checksums and MP3 boundaries for 6,864 synthetic British English clips in 511 packs. |

## Limits

The live OpenAI service was unavailable without a configured key. Tests used synthetic microphone input, simulated Realtime events and intercepted HTTP responses. An attempted local WebRTC connection produced no ICE candidates in the cloud browser. Provider latency, speech accuracy, remote barge-in and pronunciation quality remain unverified. Automated accessibility checks cover selected states, not a certification. Test with assistive technology, actual devices, a supervised child and approved adult test audio before wider release. Checked 12 titles and channel attribution in the YouTube embeds against the official preparation pages, examiner notes and extracts in the teaching guides. Full YouTube playback and caption tracks were unavailable. The [GitHub Pages site](https://foxicall.github.io/Cambridge_English/) serves the static version. OpenAI features require a separate Next.js host.

## 50-item checklist

Checked rows passed the indicated local checks. Open rows identify an external verification still needed or a limit on what the evidence supports. Each path is relative to the repository root.

| # | Requirement | Implementation | Evidence |
|---|---|---|---|
| 1 | Six tracks | `src/lib/exam.ts` | Checked all six schedules and 34 complete typed mocks |
| 2 | Six real differences | `src/components/illustrations/Differences.tsx` | Checked all 60 contrasts and child-only mock scenes |
| 3 | Exchange roles | `src/data/exams/flyers.json`, `src/lib/exam.ts` | Checked both five-fact cards, intent and hidden answers |
| 4 | Story | `src/components/illustrations/Stories.tsx` | Checked four practice and five mock panels, title, speakers and enlargement |
| 5 | Adaptive personal questions | `src/lib/exam.ts` | Checked eight questions per Flyers practice set, five in a mock and follow-up branching |
| 6 | KET interview and partner | `src/data/exams/key.json`, `src/components/illustrations/Tiles.tsx` | Checked partner role changes and five choices |
| 7 | PET parts | `src/data/exams/preliminary.json`, `src/components/stage/session.ts` | Checked photo, timer, decision and follow-up turns |
| 8 | 34 sets and 162 quick drills | `src/app/practice/page.tsx`, `tests/exam.test.ts` | Checked all sets and each part's short drill |
| 9 | Criteria | `src/lib/scoring/rubric.ts`, `src/lib/server/assessor.ts` | Checked a live Gemini full mock with synthetic adult audio, practice criteria and missing evidence. Scores have no official standing |
| 10 | Three tiers | `src/components/stage/session.ts`, `src/lib/exam.ts` | Checked rephrase, choice and starter progression. Practice starts help after 6.6 seconds of waiting |
| 11 | WebRTC and barge-in | `src/lib/voice/realtime.ts`, `src/app/api/realtime/session/route.ts` | Open for live service. Simulated data channel and cancellation tested |
| 12 | Hands-free and push-to-talk | `src/lib/voice/index.ts`, `e2e/stage.spec.ts` | Checked both with synthetic audio and track cleanup |
| 13 | British voice and speed | `src/lib/voice/speech.ts`, `src/lib/voice/library.json` | Checked bundled clips and three rates. Live provider voice unverified |
| 14 | Recasting | `src/lib/scoring/local.ts`, `src/app/api/examiner/route.ts` | Open for live recasts. Local responses and HTTP contract checked |
| 15 | Live captions | `src/components/stage/index.tsx`, `src/lib/voice/realtime.ts` | Open for live transcription. Simulated deltas and caption controls checked |
| 16 | Slow replay | `src/components/stage/session.ts` | Checked R, replay and independent evidence handling |
| 17 | Sentence stems and vocabulary | `src/components/stage/index.tsx` | Checked H and hidden mock hints |
| 18 | Private recording and review | `src/lib/voice/audio.ts`, `src/components/insights/Report.tsx` | Checked memory-only WAV capture, player and summary privacy |
| 19 | Child safety | `src/lib/server/persona.ts`, `src/lib/server/assessor.ts` | Open for live safety review. Boundaries and server-owned task context reviewed |
| 20 | Microphone and recovery | `src/lib/voice/index.ts`, `src/app/api/stt/route.ts`, `src/app/api/tts/route.ts` | Open for real network recovery. Tested up to eight seconds of local sound detection after capture starts, denial, muted input and simulated HTTP recovery |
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
| 32 | Sentence comparisons | `src/lib/server/assessor.ts`, `src/components/insights/Report.tsx` | Open for live upgrades. Each usable answer paired with the model for that prompt, with a personalised rewrite where supported |
| 33 | Vocabulary and pronunciation | `src/lib/scoring/local.ts`, `src/lib/server/assessor.ts` | Tested live Gemini with synthetic speech. Open for physical device testing. Checked three suggestions and no pronunciation marks from text |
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
| 46 | Strict TypeScript and Zod | `tsconfig.json`, `src/lib/server/http.ts`, `tests/api.test.ts` | Checked strict types, seven route contracts, limits, errors and secret isolation |
| 47 | Functional integration | `e2e/audit.spec.ts`, `e2e/insights.spec.ts`, `e2e/stage.spec.ts` | Open for live service. All local browser flows passed. No production dependency on test doubles |
| 48 | Server configuration | `.env.example`, `src/app/layout.tsx`, `render.yaml`, `vercel.json` | Checked no-key guidance. Static deployment verified. Render and Vercel configs supplied, untested |
| 49 | Automated verification | `tests/exam.test.ts`, `tests/scoring.test.ts`, `tests/api.test.ts`, `package.json` | Checked lint, strict typing, unit tests and production builds |
| 50 | Runtime audit | `playwright.config.ts`, `e2e/audit.spec.ts`, `tests/static.mjs` | Checked core routes in Chromium, production browser tests and static subpath smoke test |

## Release file list

Output of `git ls-files` for this release.

```text
.env.example
.github/workflows/android.yml
.github/workflows/pages.yml
.gitignore
AGENTS.md
README.md
VERIFICATION.md
android/.gitignore
android/README.md
android/app/build.gradle
android/app/src/main/AndroidManifest.xml
android/app/src/main/java/io/github/foxicall/speakup/MainActivity.java
android/app/src/main/java/io/github/foxicall/speakup/PlayBilling.java
android/app/src/main/java/io/github/foxicall/speakup/PlayVerifier.java
android/app/src/main/java/io/github/foxicall/speakup/Subscription.java
android/app/src/main/res/drawable/ic_voice.xml
android/app/src/main/res/mipmap-anydpi/speakup_icon.xml
android/app/src/main/res/values-v27/app.xml
android/app/src/main/res/values/app.xml
android/app/src/main/res/xml/data_extraction.xml
android/app/src/test/java/io/github/foxicall/speakup/SubscriptionTest.java
android/build.gradle
android/gradle.properties
android/settings.gradle
android/verify_bundle.py
android/voicepack/build.gradle
docs/SPEAKING_TUTOR.md
docs/cambridge-speaking-exam-rules.md
docs/google-play-100.zh-Hant.md
docs/pronunciation-reference.md
docs/youtube-qbank-sources.md
e2e/archived-mock.spec.ts
e2e/audit.spec.ts
e2e/bank-browser.spec.ts
e2e/bank-paper.spec.ts
e2e/flyers.spec.ts
e2e/insights.spec.ts
e2e/microphone.spec.ts
e2e/park.spec.ts
e2e/scoring.spec.ts
e2e/stage.spec.ts
educator.html
eslint.config.mjs
index.html
next.config.ts
package-lock.json
package.json
playwright.config.ts
postcss.config.mjs
public/adventures.webp
public/first.webp
public/higher-levels.webp
public/manifest.webmanifest
public/mark.svg
public/painting.webp
public/picnic.webp
public/privacy.html
public/recognition/NOTICE.txt
public/recognition/english-0.15.tar.gz
public/robot.webp
public/speakup-192.png
public/speakup-512.png
public/speech/00662276c96e.bin
public/speech/01068cc04f4f.bin
public/speech/016d9e553a86.bin
public/speech/018268a96e9e.bin
public/speech/0234fa7a30d6.bin
public/speech/025168a75825.bin
public/speech/02f896c39037.bin
public/speech/034b8aa866f3.bin
public/speech/0359d10b6343.bin
public/speech/03cd362fc6c5.bin
public/speech/0440e4938e1e.bin
public/speech/045d4e020324.bin
public/speech/0550025e2b94.bin
public/speech/059cf3029efb.bin
public/speech/06266af17317.bin
public/speech/0762848786bb.bin
public/speech/07ddc59dcdbf.bin
public/speech/07ed5b7e2bcb.bin
public/speech/07f3a898eea2.bin
public/speech/0824d2297691.bin
public/speech/0a88074462ba.bin
public/speech/0b0904e01920.bin
public/speech/0b880d1633c3.bin
public/speech/0c4e1f139c11.bin
public/speech/0e76d75bd37d.bin
public/speech/0e8685c28cf9.bin
public/speech/0ec615fffa0a.bin
public/speech/0ecf863e0233.bin
public/speech/0efacd964446.bin
public/speech/1025ace1cbd6.bin
public/speech/10292c27ad41.bin
public/speech/11478bdad6d7.bin
public/speech/114e68649e78.bin
public/speech/116c744c616e.bin
public/speech/118d9363a1d7.bin
public/speech/11a9b18127b5.bin
public/speech/120f76dd5dd7.bin
public/speech/12c8605c50c3.bin
public/speech/12d0fbce64ec.bin
public/speech/12e27d6ede1b.bin
public/speech/12ea8e9392e8.bin
public/speech/1302fc80ea59.bin
public/speech/139af2b8fad0.bin
public/speech/13c8189999f4.bin
public/speech/1573eb169fff.bin
public/speech/15cb6e54edd7.bin
public/speech/1657dc5de783.bin
public/speech/16df5c729e44.bin
public/speech/17bad962c169.bin
public/speech/17cbd9ff1c5d.bin
public/speech/18f9078d2109.bin
public/speech/196ccfb4c4fe.bin
public/speech/19d740ae122c.bin
public/speech/1a1f625701fd.bin
public/speech/1a8e594a50f3.bin
public/speech/1b353852b21c.bin
public/speech/1be6d42454e9.bin
public/speech/1d9db66ef2e0.bin
public/speech/1dbe3d5c80b5.bin
public/speech/1df2b7bc66d1.bin
public/speech/1e9a02da17ed.bin
public/speech/1ec22bc8feee.bin
public/speech/1f0c19759e96.bin
public/speech/1f8bad17b37e.bin
public/speech/1f90ee881f21.bin
public/speech/2053bc8b0b61.bin
public/speech/205ae1f22d28.bin
public/speech/2061fc9021df.bin
public/speech/20a39c999611.bin
public/speech/20b977a3cc82.bin
public/speech/216fcbd28b5a.bin
public/speech/21be6ccb88ed.bin
public/speech/2210d89a3c82.bin
public/speech/2389a8ca5014.bin
public/speech/23caf070add7.bin
public/speech/24fa61ca3265.bin
public/speech/2507cf10ff65.bin
public/speech/266d37732d0e.bin
public/speech/26eb198239cf.bin
public/speech/274c9584890a.bin
public/speech/277f5e4ede03.bin
public/speech/28f4295d1e98.bin
public/speech/295c4963f424.bin
public/speech/2975fbe3d900.bin
public/speech/2978b6216803.bin
public/speech/2a1971e77e75.bin
public/speech/2a5ae257bbc6.bin
public/speech/2b117b3cdf42.bin
public/speech/2b27b74cbf47.bin
public/speech/2bd977ea5740.bin
public/speech/2c261693b904.bin
public/speech/2cb55f7c6a77.bin
public/speech/2cbba5cb71c9.bin
public/speech/2cfbfa7d3a81.bin
public/speech/2dd0b5448abd.bin
public/speech/2e7bc621baf4.bin
public/speech/2f14dab09247.bin
public/speech/302290632f4c.bin
public/speech/30f94a8eef14.bin
public/speech/3125897d7846.bin
public/speech/32452848bc0d.bin
public/speech/3252b863d1dd.bin
public/speech/32e2fe690c73.bin
public/speech/32f95400c61c.bin
public/speech/3361ca5c93c3.bin
public/speech/3444572e0608.bin
public/speech/34a17a576a00.bin
public/speech/34da7241e935.bin
public/speech/3503eeb2f78f.bin
public/speech/35cdc78be4f4.bin
public/speech/365388fd01ce.bin
public/speech/36c6e5ce3d50.bin
public/speech/37f20e731744.bin
public/speech/3822f3869454.bin
public/speech/398ce88a8fe4.bin
public/speech/39f936fb67a2.bin
public/speech/3b201f0a2842.bin
public/speech/3c15bfde30a7.bin
public/speech/3d3eeef80057.bin
public/speech/3dabe6dc1f24.bin
public/speech/3dd40c90ae3b.bin
public/speech/3f39b0ddd494.bin
public/speech/3f6cd0a91854.bin
public/speech/3fe43d0fbfa6.bin
public/speech/401ffe9e551a.bin
public/speech/403ba9248044.bin
public/speech/406b213057de.bin
public/speech/407dc2e2f8ad.bin
public/speech/4091a330f541.bin
public/speech/40bbaa958dd5.bin
public/speech/4129c9415e2f.bin
public/speech/419ccb9e5365.bin
public/speech/41ab84646e0a.bin
public/speech/41f147f9f8ef.bin
public/speech/41f7fce97d06.bin
public/speech/420e2cc0dbca.bin
public/speech/4229b54159ab.bin
public/speech/42acaae13a25.bin
public/speech/43130632aee6.bin
public/speech/431a97d9cdf3.bin
public/speech/44005273bf24.bin
public/speech/44561ad53ca3.bin
public/speech/447495f7325f.bin
public/speech/45535ad7c6c8.bin
public/speech/4588f0361e4e.bin
public/speech/45a339b9f5c4.bin
public/speech/45b42ae5d5d6.bin
public/speech/45df60ae9ef5.bin
public/speech/460fdd80df7d.bin
public/speech/472c693a2ba0.bin
public/speech/47bcb6544267.bin
public/speech/4813d4bbed32.bin
public/speech/489257bd73a1.bin
public/speech/48b594a50d29.bin
public/speech/492590a60daf.bin
public/speech/495212f285b2.bin
public/speech/49a41cacbb3b.bin
public/speech/49c0ded5d81d.bin
public/speech/4a6c2d9ec4bc.bin
public/speech/4a98a8ad1645.bin
public/speech/4b401bb594bd.bin
public/speech/4c1e37ec75f7.bin
public/speech/4df59acaf9de.bin
public/speech/4edb30616f72.bin
public/speech/4ef6cdc94cac.bin
public/speech/4f189308dea1.bin
public/speech/5021b1662c52.bin
public/speech/512420c7f096.bin
public/speech/51dc3d0dc0bd.bin
public/speech/5218d64e73b5.bin
public/speech/52805bb7d045.bin
public/speech/52c3c45cad60.bin
public/speech/53114227066a.bin
public/speech/536f1f1a40f2.bin
public/speech/544f22e6bbd2.bin
public/speech/55030faace0a.bin
public/speech/55a7aabb9692.bin
public/speech/55c0ea56f730.bin
public/speech/570339dd1fc1.bin
public/speech/57dc0b5c02ec.bin
public/speech/58ee30a20bf2.bin
public/speech/593e5d73116c.bin
public/speech/599e9ec35cb8.bin
public/speech/59bd7b96a0de.bin
public/speech/5ab37026c25e.bin
public/speech/5ab5e1dfbc6f.bin
public/speech/5ada071fbd26.bin
public/speech/5b22c32b14cf.bin
public/speech/5bec782f9ddb.bin
public/speech/5c5b60b28d2d.bin
public/speech/5dde7680ffe5.bin
public/speech/5e8d7bcfbc01.bin
public/speech/5ea658e4dbcc.bin
public/speech/5ed77faca8a5.bin
public/speech/5fa5f91fb349.bin
public/speech/5fd7e54df888.bin
public/speech/6033afdb5b34.bin
public/speech/604d1a1ce720.bin
public/speech/61216cde423c.bin
public/speech/6160250d593a.bin
public/speech/6168ea3f013f.bin
public/speech/616d0c7fd6e6.bin
public/speech/61d1ba3a039b.bin
public/speech/6256c2817222.bin
public/speech/62843fbe73c8.bin
public/speech/62b3d7ea783b.bin
public/speech/6347cadb58ca.bin
public/speech/6429a670b138.bin
public/speech/646bec1d8d73.bin
public/speech/6479d63437f3.bin
public/speech/65773a1f28d1.bin
public/speech/6577e35c3f0f.bin
public/speech/67026132b1b9.bin
public/speech/675be9ac2733.bin
public/speech/67ad7c670e5b.bin
public/speech/67b912b9481e.bin
public/speech/6886981e7429.bin
public/speech/68df70fd98df.bin
public/speech/690043550034.bin
public/speech/6961f14543d4.bin
public/speech/69e0ca7d30f5.bin
public/speech/6a7177906887.bin
public/speech/6acd6fddbeea.bin
public/speech/6b502043617a.bin
public/speech/6b8690d2c7ae.bin
public/speech/6d24795a5423.bin
public/speech/6da1f16546a7.bin
public/speech/6dc70f7de500.bin
public/speech/6f15e722289d.bin
public/speech/6f34ae00ffe4.bin
public/speech/6f34bdc18b17.bin
public/speech/6f4b6ef99883.bin
public/speech/70f3ef162a7b.bin
public/speech/7172437e4e7e.bin
public/speech/71d46cea179e.bin
public/speech/71dcd81c6e93.bin
public/speech/72a204f1f9aa.bin
public/speech/73735c1272e4.bin
public/speech/7396cfd60cff.bin
public/speech/7404355aecac.bin
public/speech/752ed498daaa.bin
public/speech/755ae85b7cc1.bin
public/speech/761c66adacb7.bin
public/speech/76e256231c7b.bin
public/speech/770283889747.bin
public/speech/772b62b7c67f.bin
public/speech/7738b947d041.bin
public/speech/773fb6178fce.bin
public/speech/785da52008a9.bin
public/speech/786dec2396ac.bin
public/speech/78a5afc24cea.bin
public/speech/791815069153.bin
public/speech/7be7e21d0cf8.bin
public/speech/7c8fd3cfedc2.bin
public/speech/7c906245d475.bin
public/speech/7cdde7fdbe49.bin
public/speech/7d2956eea389.bin
public/speech/7e86762233c6.bin
public/speech/7fb7a425cc03.bin
public/speech/8027224db67b.bin
public/speech/802daac6ff8a.bin
public/speech/80a1e33c5686.bin
public/speech/812d38fa9fbb.bin
public/speech/81dbb60fd0a2.bin
public/speech/81f4623ee69b.bin
public/speech/82872472717f.bin
public/speech/82970d9a5b55.bin
public/speech/83251089a6b7.bin
public/speech/837ccd06aac1.bin
public/speech/83afd2f73ad5.bin
public/speech/83c7256ffe18.bin
public/speech/841856ec171c.bin
public/speech/8522e5922840.bin
public/speech/85b76b46e66f.bin
public/speech/85fa2936743b.bin
public/speech/864f095e84e7.bin
public/speech/86b49677d525.bin
public/speech/878171e50f1d.bin
public/speech/87993783b4fe.bin
public/speech/881cdc8d5f07.bin
public/speech/885a9708a5d8.bin
public/speech/897c3649a461.bin
public/speech/898c65a70bcd.bin
public/speech/89f5564be633.bin
public/speech/8a6e581b5c20.bin
public/speech/8ba4a076849c.bin
public/speech/8c2daf25006c.bin
public/speech/8c8bfa1de05e.bin
public/speech/8cc6ef626dd8.bin
public/speech/8ccaadb60a0e.bin
public/speech/8d5d26ad72e8.bin
public/speech/8fcdbfc67137.bin
public/speech/902e8e6cade4.bin
public/speech/9082d4711d49.bin
public/speech/916017e4f8cf.bin
public/speech/91a7d26dea7f.bin
public/speech/931e64ca7f7b.bin
public/speech/9333823f8a12.bin
public/speech/93989e60a990.bin
public/speech/946b9a2ad7ed.bin
public/speech/947ae73e1615.bin
public/speech/94bb6a99607d.bin
public/speech/94ee3b75054d.bin
public/speech/9580f9062e45.bin
public/speech/95a1cc320d1b.bin
public/speech/95b986b0778e.bin
public/speech/9627522fabfd.bin
public/speech/96abc64b3e3b.bin
public/speech/99546574059c.bin
public/speech/99b86bae952f.bin
public/speech/99db29885367.bin
public/speech/9b6603fbe84f.bin
public/speech/9b71d783f12f.bin
public/speech/9b87cd9f7ee3.bin
public/speech/9c1348476743.bin
public/speech/9c29dcf53fe7.bin
public/speech/9dbd80431dbf.bin
public/speech/9ec97a757e0c.bin
public/speech/9edc31920781.bin
public/speech/9efd5556c238.bin
public/speech/CREDITS.txt
public/speech/a014a65198e2.bin
public/speech/a03bdb1cb0c5.bin
public/speech/a03dd6ef3e1e.bin
public/speech/a0b211fea9e7.bin
public/speech/a0d0ff5ff599.bin
public/speech/a22737d0c554.bin
public/speech/a246ffa3f58d.bin
public/speech/a3a4c038d9b9.bin
public/speech/a3b622b2e8e5.bin
public/speech/a44c9ed6c951.bin
public/speech/a46a9e8c3e26.bin
public/speech/a4bcb413f48c.bin
public/speech/a514873f2ea9.bin
public/speech/a591c8014d36.bin
public/speech/a67601f25c58.bin
public/speech/a6da4fa3421f.bin
public/speech/a770a127071b.bin
public/speech/a7c4296fe995.bin
public/speech/a97ff906f176.bin
public/speech/a993c89eeefa.bin
public/speech/a99ec8b709f4.bin
public/speech/aa214b3e6665.bin
public/speech/aaaedac5d3bd.bin
public/speech/ab3141b2d903.bin
public/speech/acee2076d5a6.bin
public/speech/ae4a5cfd4b14.bin
public/speech/af26acc55c09.bin
public/speech/af4df6b37951.bin
public/speech/b0ea16ff5bc6.bin
public/speech/b0f77e18e9a0.bin
public/speech/b0f8973aa0c4.bin
public/speech/b10ff0269010.bin
public/speech/b188c3184a48.bin
public/speech/b24c9c39dd92.bin
public/speech/b343b66af9c7.bin
public/speech/b38fea279150.bin
public/speech/b45ec65aca44.bin
public/speech/b559e1354dcf.bin
public/speech/b55c976cf4a4.bin
public/speech/b5a54a91e3f4.bin
public/speech/b671fe5b4a38.bin
public/speech/b6e521ae6460.bin
public/speech/b74ad156f1eb.bin
public/speech/b864c09cdeff.bin
public/speech/b8815faca181.bin
public/speech/b894a46bbac4.bin
public/speech/bb4e3485d634.bin
public/speech/bcc69d4e55aa.bin
public/speech/bd1a688530b3.bin
public/speech/bdc70b7c8de8.bin
public/speech/bed669e7812b.bin
public/speech/bef2aab32941.bin
public/speech/bf2813eab595.bin
public/speech/bfa5566769e0.bin
public/speech/c04ec6b478ca.bin
public/speech/c0dc330270f1.bin
public/speech/c1782583aa49.bin
public/speech/c2eb9849d4df.bin
public/speech/c2fe1fae5d37.bin
public/speech/c37348a3c60c.bin
public/speech/c4c67e8497cd.bin
public/speech/c532c51ad36a.bin
public/speech/c55fdec3f742.bin
public/speech/c5919dc60f24.bin
public/speech/c5ff9b2addf6.bin
public/speech/c62e73572891.bin
public/speech/c63bc1b3b1ed.bin
public/speech/c6bdccaa9d28.bin
public/speech/c78190eb4e07.bin
public/speech/c8027d1dc8c8.bin
public/speech/c82e9ead53c7.bin
public/speech/c840a557643b.bin
public/speech/c8714bd782c6.bin
public/speech/cb88e421e99b.bin
public/speech/cbc6053ddf70.bin
public/speech/cbc986ead238.bin
public/speech/cc05d51cf4c0.bin
public/speech/cc303a881e24.bin
public/speech/ce524de34184.bin
public/speech/cedb2b347455.bin
public/speech/cf26d62fa824.bin
public/speech/cf2c5628bbf5.bin
public/speech/cfa78a2c0683.bin
public/speech/cfb542f6971a.bin
public/speech/d01f89258b85.bin
public/speech/d060d539e6a1.bin
public/speech/d06f5b059770.bin
public/speech/d136c2143ae2.bin
public/speech/d1d8c82cd27d.bin
public/speech/d2164519f064.bin
public/speech/d24d22fb3d0c.bin
public/speech/d2a8ddb07838.bin
public/speech/d3eec8407572.bin
public/speech/d44a7171be86.bin
public/speech/d4aaa3412551.bin
public/speech/d4d155c97098.bin
public/speech/d52a7cc91a9b.bin
public/speech/d572fa0f5329.bin
public/speech/d5b0ff50025f.bin
public/speech/d623368300f3.bin
public/speech/d623f3dace04.bin
public/speech/d6a14ead7bde.bin
public/speech/d6adf6c203b6.bin
public/speech/d6c8af0c173c.bin
public/speech/d70c9daac8c5.bin
public/speech/d787f2aa2254.bin
public/speech/d8190744e2b6.bin
public/speech/d8af6bb84234.bin
public/speech/d95525b5abb7.bin
public/speech/d97eb338354f.bin
public/speech/d9a77adf67aa.bin
public/speech/d9e5d068a734.bin
public/speech/da0eb5624d9d.bin
public/speech/da71e9b82b86.bin
public/speech/dc63219bf501.bin
public/speech/dce334d6d5bf.bin
public/speech/dd2708c70632.bin
public/speech/dd373f874aa1.bin
public/speech/dd7d718384ed.bin
public/speech/de997334141e.bin
public/speech/df25b7407f75.bin
public/speech/df4939f1e06f.bin
public/speech/dfd536751e53.bin
public/speech/dfe1efaa3154.bin
public/speech/e00fbebba82d.bin
public/speech/e064a0734ee2.bin
public/speech/e116d59a7bc8.bin
public/speech/e1c96e6eb697.bin
public/speech/e371a31d4c72.bin
public/speech/e386b211dfa7.bin
public/speech/e41ae972f014.bin
public/speech/e496059da9cd.bin
public/speech/e5b56d581aad.bin
public/speech/e6ac6b0aa059.bin
public/speech/e75c059f55a7.bin
public/speech/e777779862c5.bin
public/speech/e7d718f58d1a.bin
public/speech/e7eea57b98a8.bin
public/speech/e9514ef25e3e.bin
public/speech/e97ae0d6472d.bin
public/speech/e9826c57c2e3.bin
public/speech/e9e79d22747e.bin
public/speech/ea63a1765e89.bin
public/speech/ea900eeec5b0.bin
public/speech/eadea7dedff1.bin
public/speech/eae83a67d3b9.bin
public/speech/eb0c60b6a374.bin
public/speech/eb717180ca2f.bin
public/speech/eb7ab4aadcea.bin
public/speech/ebd5704355d8.bin
public/speech/ebdd08f0ff84.bin
public/speech/ed3fd8aea36a.bin
public/speech/ed4bb5de018d.bin
public/speech/ed7775a57627.bin
public/speech/ed94d26a8eb1.bin
public/speech/edc55bd4b0a3.bin
public/speech/ef30a9c53de0.bin
public/speech/efc9be5da483.bin
public/speech/efdf22f15c57.bin
public/speech/f0250f1bff09.bin
public/speech/f0b65b8eed41.bin
public/speech/f1527fe6e450.bin
public/speech/f1914a2f8ae6.bin
public/speech/f1a5c107f27c.bin
public/speech/f3a7d6025202.bin
public/speech/f4ad348e03a0.bin
public/speech/f5113e1657a3.bin
public/speech/f55b66397043.bin
public/speech/f55c156b6ce7.bin
public/speech/f586f6a3fa43.bin
public/speech/f5ec62b47124.bin
public/speech/f6483d5070ad.bin
public/speech/f6643d425edb.bin
public/speech/f81b7f9f6f06.bin
public/speech/f82487249abc.bin
public/speech/f86d3f2f59fb.bin
public/speech/f8bd28e96ccf.bin
public/speech/f8c2493939c4.bin
public/speech/f8dc0274da63.bin
public/speech/fa0db8f0c372.bin
public/speech/fc0678ab2d43.bin
public/speech/fc76b8441281.bin
public/speech/fcd2638c57b7.bin
public/speech/fcd825bac514.bin
public/speech/fcdd111f1775.bin
public/speech/fd3a941db0cc.bin
public/speech/fd7d95ad62d7.bin
public/speech/fdc297296475.bin
public/speech/feb2ee2968ec.bin
public/speech/fec27e5eea97.bin
public/speech/ffac8ef504dd.bin
render.yaml
scripts/qbank.ts
scripts/sync-rules.mjs
scripts/voice/generate.py
scripts/voice/prompts.ts
src/app/api/billing/play/route.ts
src/app/api/billing/web/checkout/route.ts
src/app/api/billing/web/portal/route.ts
src/app/api/billing/web/status/route.ts
src/app/api/billing/web/webhook/route.ts
src/app/api/educator/live/route.ts
src/app/api/educator/test/route.ts
src/app/api/evaluate-turn/route.ts
src/app/api/evaluate/route.ts
src/app/api/examiner/route.ts
src/app/api/realtime/session/route.ts
src/app/api/stt/route.ts
src/app/api/tts/route.ts
src/app/educator/page.tsx
src/app/exam/[level]/page.tsx
src/app/globals.css
src/app/home.css
src/app/icon.svg
src/app/layout.tsx
src/app/page.tsx
src/app/plans/page.tsx
src/app/practice/QuestionBank.tsx
src/app/practice/bank.module.css
src/app/practice/location.ts
src/app/practice/page.tsx
src/app/practice/practice.css
src/app/progress/ScoreTrends.tsx
src/app/progress/page.tsx
src/app/progress/trends.module.css
src/app/vocabulary/page.tsx
src/components/DeviceTranscript.tsx
src/components/Exam.tsx
src/components/Header.tsx
src/components/LevelSelect.module.css
src/components/LevelSelect.tsx
src/components/MicCheck.tsx
src/components/ParkLesson.tsx
src/components/ParkMicrophone.tsx
src/components/Site.tsx
src/components/SkillHistory.tsx
src/components/educator/Assessment.tsx
src/components/educator/Workspace.tsx
src/components/educator/assessment.module.css
src/components/educator/workspace.module.css
src/components/illustrations/BankScene.tsx
src/components/illustrations/BranchMap.module.css
src/components/illustrations/BranchMap.tsx
src/components/illustrations/ClubTiles.tsx
src/components/illustrations/Differences.tsx
src/components/illustrations/Drawing.tsx
src/components/illustrations/Figures.tsx
src/components/illustrations/FlyersTrips.tsx
src/components/illustrations/HigherScenes.tsx
src/components/illustrations/HigherTasks.module.css
src/components/illustrations/HigherTasks.tsx
src/components/illustrations/Indoors.tsx
src/components/illustrations/Landscapes.tsx
src/components/illustrations/MoreDifferences.tsx
src/components/illustrations/MoreStories.tsx
src/components/illustrations/Objects.tsx
src/components/illustrations/OptionArt.tsx
src/components/illustrations/OptionBoard.module.css
src/components/illustrations/OptionBoard.tsx
src/components/illustrations/ParkScene.tsx
src/components/illustrations/Performance.tsx
src/components/illustrations/Pictures.module.css
src/components/illustrations/Pupil.tsx
src/components/illustrations/Scenes.tsx
src/components/illustrations/Stories.tsx
src/components/illustrations/Tiles.tsx
src/components/illustrations/TopicArt.tsx
src/components/illustrations/Zoom.tsx
src/components/illustrations/assets.ts
src/components/illustrations/bank/Cae.tsx
src/components/illustrations/bank/Cpe.tsx
src/components/illustrations/bank/Fce.tsx
src/components/illustrations/bank/Pet.tsx
src/components/illustrations/bank/Studio.tsx
src/components/illustrations/index.tsx
src/components/insights/ArchivedMock.tsx
src/components/insights/InstantFeedback.tsx
src/components/insights/ListenerReport.tsx
src/components/insights/MockScoring.tsx
src/components/insights/Playback.tsx
src/components/insights/PronunciationCoach.tsx
src/components/insights/Report.tsx
src/components/insights/Resources.tsx
src/components/insights/TurnAccordion.tsx
src/components/insights/feedback.module.css
src/components/insights/history.ts
src/components/insights/insights.module.css
src/components/insights/listener.module.css
src/components/insights/pronunciation.module.css
src/components/insights/sources.json
src/components/insights/useReviewAudio.ts
src/components/mic-check.css
src/components/park.css
src/components/plans/Plans.tsx
src/components/plans/plans.module.css
src/components/stage/index.tsx
src/components/stage/session.ts
src/components/stage/stage.css
src/data/bank-words.json
src/data/exams/advanced.json
src/data/exams/drills.json
src/data/exams/first.json
src/data/exams/flyers.json
src/data/exams/key.json
src/data/exams/preliminary.json
src/data/exams/proficiency.json
src/data/exams/qbank/board-art.ts
src/data/exams/qbank/boards.ts
src/data/exams/qbank/cae.ts
src/data/exams/qbank/cpe.ts
src/data/exams/qbank/fce.ts
src/data/exams/qbank/flyers.ts
src/data/exams/qbank/index.json
src/data/exams/qbank/interview.ts
src/data/exams/qbank/ket-boards.ts
src/data/exams/qbank/ket.ts
src/data/exams/qbank/paired.ts
src/data/exams/qbank/pet-boards.ts
src/data/exams/qbank/pet.ts
src/data/exams/qbank/scenes/cae.json
src/data/exams/qbank/scenes/cpe.json
src/data/exams/qbank/scenes/fce.json
src/data/exams/qbank/scenes/pet.json
src/data/speaking-rules.json
src/lib/billing/offers.ts
src/lib/billing/play.ts
src/lib/billing/web.ts
src/lib/device.ts
src/lib/drills.ts
src/lib/exam.ts
src/lib/examRoute.ts
src/lib/gemini/assess.ts
src/lib/gemini/audio.ts
src/lib/gemini/client.ts
src/lib/gemini/errors.ts
src/lib/gemini/live.ts
src/lib/gemini/models.ts
src/lib/gemini/transcribe.ts
src/lib/gemini/transport.ts
src/lib/gemini/vocabulary.ts
src/lib/habits.ts
src/lib/higher.ts
src/lib/progress.ts
src/lib/pronunciation.ts
src/lib/qbank/all.ts
src/lib/qbank/build.ts
src/lib/qbank/catalog.ts
src/lib/qbank/load.ts
src/lib/retell.ts
src/lib/rules.ts
src/lib/scoring/completePractice.ts
src/lib/scoring/feedback.ts
src/lib/scoring/index.ts
src/lib/scoring/listener.ts
src/lib/scoring/local.ts
src/lib/scoring/recast.ts
src/lib/scoring/rubric.ts
src/lib/scoring/schema.ts
src/lib/server/assessor.ts
src/lib/server/gemini.ts
src/lib/server/http.ts
src/lib/server/persona.ts
src/lib/server/playBilling.ts
src/lib/server/registerScenarios.ts
src/lib/server/webBilling.ts
src/lib/server/webBillingStripe.ts
src/lib/store.tsx
src/lib/types.ts
src/lib/voice/audio.ts
src/lib/voice/deviceTranscript.ts
src/lib/voice/index.ts
src/lib/voice/levels.ts
src/lib/voice/library.json
src/lib/voice/library.ts
src/lib/voice/network.ts
src/lib/voice/realtime.ts
src/lib/voice/recognition.ts
src/lib/voice/recorder.ts
src/lib/voice/speech.ts
src/lib/voice/track.ts
src/lib/voice/transcribe.ts
src/static/Image.tsx
src/static/Link.tsx
src/static/UpdateNotice.tsx
src/static/educator.tsx
src/static/main.tsx
src/static/navigation.ts
store/en-GB/01-levels.png
store/en-GB/02-question-bank.png
store/en-GB/03-underwater.png
store/en-GB/04-report.png
store/en-GB/feature-graphic.png
store/en-GB/listing.md
store/zh-Hant/listing.md
tests/api.test.ts
tests/bank-art.test.ts
tests/drills.test.ts
tests/educator-static.mjs
tests/exam.test.ts
tests/flyers-art.test.ts
tests/gallery.test.ts
tests/gemini-live.test.ts
tests/gemini-routes.test.ts
tests/gemini-stt.test.ts
tests/gemini-vocabulary.test.ts
tests/gemini.test.ts
tests/habits.test.ts
tests/higher-art.test.ts
tests/history-feedback.test.ts
tests/history.test.ts
tests/listener.test.ts
tests/mock-feedback.test.ts
tests/plan-flows.mjs
tests/plans.test.ts
tests/play-billing.test.ts
tests/progress.test.ts
tests/pronunciation.test.ts
tests/qbank-browser.mjs
tests/qbank.test.ts
tests/realtime.test.ts
tests/rules.test.ts
tests/scenes.test.ts
tests/scoring.test.ts
tests/speech-recognition.test.ts
tests/static-drill.mjs
tests/static-mock.mjs
tests/static-update.mjs
tests/static.mjs
tests/story-feedback.test.ts
tests/voice.test.ts
tests/web-billing.test.ts
tsconfig.json
vercel.json
vite.config.ts
```
