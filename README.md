# SpeakUp

Independent English speaking practice for A2 Flyers, A2 Key for Schools (KET) and B1 Preliminary for Schools (PET). No sign-in is needed. Cambridge English does not endorse this product or issue scores through it.

## Try a lesson

Select A2 Flyers and **Start speaking** on a fresh profile. Listen to Ms Clara, then tell her where the dog is. Record and check your own answer, practise with someone or type “On the bench.” Try describing the kite without a hint. The second picture can be resumed locally. Use **Full Flyers practice** to go straight to all four parts.

Use the home screen for practice or timed simulation, or open **Quick practice** for a single part. Choose one of three test sets per level. Picture tasks support enlargement. **Listen and retell** gives an audio-described alternative with separate progress. In a speaking session use R to hear the prompt slowly, H for practice hints, Esc to pause, or hold Space in push-to-talk mode. Use the settings button for speed, text size and spacing, contrast, motion and captions.

| Track | Full session | Tasks |
| --- | --- | --- |
| Flyers | 7–9 minutes | Six differences, a card exchange in both directions, a five-picture story and personal questions |
| Key | 8–10 minutes | Interview and five-picture discussion with a simulated partner |
| Preliminary | 10–12 minutes | Interview, one-minute picture description, joint decision and follow-up discussion |

Timers use the middle of each range and advance after a complete turn. The child can finish early or speak past the suggested time. Practice offers extra support after thinking time. Typed answers keep captions available. A partner can listen and check an answer without microphone permission.

## Run locally

Use Node 24 and npm. A microphone needs localhost or a secure HTTPS origin. The browser downloads the pictures, fonts and British audio clips from this app.

```sh
npm ci
npm run dev -- -H 0.0.0.0 -p 3000
```

Open [localhost on port 3000](http://localhost:3000). For production, stop the development server first.

```sh
npm run build
npm run start -- -H 0.0.0.0 -p 3000
```

The routes are `/`, `/practice`, `/progress`, `/vocabulary`, `/exam/flyers`, `/exam/key` (also `/exam/ket`) and `/exam/preliminary` (also `/exam/pet`). For example, `/exam/pet?mode=exam&set=2` selects the second B1 mock. Adding `part=2` starts a short practice drill.

## Deploy & Test Drive

1. Connect [foxicall/Cambridge_English](https://github.com/foxicall/Cambridge_English) to your hosting account. Select the branch containing this app and use the repository root.
2. **Render** — [Create a Blueprint](https://dashboard.render.com/blueprint/new?repo=https://github.com/foxicall/Cambridge_English) using `render.yaml`. Review the paid, always-on Starter instance and any costs before applying. Supply the optional server secret only for approved online use. For a local-only deployment, omit the secret (remove its entry in the Blueprint if the dashboard requires a value).
3. **Vercel** — alternatively, [import the Next.js project](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ffoxicall%2FCambridge_English). Choose Node 24, use `vercel.json`, configure the server environment and deploy. Vercel serves requests on demand.
4. Open the deployment’s HTTPS URL in the phone or tablet browser. Check that `/api/realtime/session` returns a JSON configuration flag. Check a spoken prompt, microphone permission, a typed answer and a printed report. For a Codex Cloud test drive use the private HTTP preview for port 3000. Restart the production command if the temporary machine stops.

Hosting is separate from pushing the repository. Each origin has separate browser storage. Export a backup before moving from a preview to a permanent URL.

### Static GitHub Pages option

```sh
npm run build:static
node tests/static.mjs
```

Publish the contents of `dist/` as a GitHub Pages artifact under `/Cambridge_English/`. This Vite build shares the React lessons and uses hash routes, for example `/Cambridge_English/#/exam/ket`. It offers local recording, self-checks, typed practice, partner practice and reports. The static site has no API or credentials. Changing the repository path requires updating the Vite base and HTML base together.

## Privacy and voice

- Start with the default local mode. No key is necessary. The app uses in-memory audio, bundled synthetic British prompts and, for other text, a locally available English voice. Captions work when sound is unavailable. Playback depends on access to the bundled assets or a local voice. Local mode has no automated speech transcription.
- Use made-up nicknames and fictional answers. Up to three profiles, avatars, preferences, a warm-up checkpoint, progress observations, summary feedback and vocabulary live in this browser. Submitted recordings and sentence comparisons are available for the current review only. The JSON backup contains all profiles, including feedback and words. Keep it private. My progress lets a grown-up export, replace from a validated backup, print and reset progress. Delete extra profiles through the avatar menu. Clearing site data removes everything.
- To enable optional OpenAI features on Next.js, copy `.env.example` to `.env.local` locally, or use secure hosting settings. Set `OPENAI_API_KEY` only on the server and restart. Set `DEFAULT_EXAM_LEVEL` to `flyers`, `key` or `preliminary`. The voice default is `DEFAULT_ACCENT=en-GB`. The example lists model overrides. Never put a secret in source control, client variables, backups or a static build.
- With a grown-up's opt-in, the browser uses a short-lived credential from `/api/realtime/session` to send microphone audio to OpenAI via WebRTC. If unavailable, `/api/stt` uses Whisper and `/api/tts` supplies speech. The examiner and evaluation routes send relevant turns, answers and, for speech assessment, an audio sample to OpenAI. Provider processing and retention depend on the organisation's terms and settings. The local nickname is excluded. Reload to end opt-in.
- Before use by children, the operator must review consent, age requirements, retention, local law and [OpenAI's under-18 guidance](https://platform.openai.com/docs/guides/safety-best-practices/under-18-api-guidance), including Zero Data Retention requirements for personal data. Keep online features disabled unless the deployment and chosen endpoints meet those requirements. An in-app checkbox does not verify guardianship. For a shared AI deployment, place the app behind an authenticated gateway with per-user quotas, spending controls and no request-body logging. Built-in origin checks, input limits and per-process throttles alone cannot secure a public paid API.

## Lesson design and evidence

[The speaking tutor specification](docs/SPEAKING_TUTOR.md) guides the rainy park exercise, fresh transfer prompts, five habits, private review, human checks, optional adult resources, visual alternatives and picture counts. The versioned Flyers mock follows the detailed paper handbook. A four-picture story is available in quick practice. The exchange has a worked example and five facts in each direction. Official demonstration links and examiner notes are in the grown-up section. No external player is loaded. Original lesson art is inline SVG. The level art and three realistic B1 scenes were generated for the app. See [British speech credits](public/speech/CREDITS.txt) and the optional regeneration instructions in `scripts/voice/generate.py`.

Independent, supported, retry and unobserved attempts are tracked separately from language feedback. Habit suggestions use fresh items from recent sessions. A grown-up can choose another habit. Reports use practice estimates only. Local scoring checks language patterns and topic evidence, cannot understand every paraphrase and withholds an overall score for sparse answers. Pronunciation requires usable audio assessment. The app never derives a Cambridge result or pass probability from habit counts. Speaking time counts recorded answers in completed sessions, excluding typing and unrecorded conversations.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
# With the production server running on port 3000, use another terminal
npx playwright install chromium
npm run test:e2e
npm run build:static
node tests/static.mjs
```

Playwright uses the installed Chromium at `/usr/bin/chromium` when available. Set `CHROMIUM_PATH` to override. Browser checks cover all nine mocks, images, keyboard controls, accessibility scans, reports, backup and synthetic microphone input. Unit tests check the exam bank, timing, hints, scoring, speech packs, storage and provider contracts. Provider tests intercept requests. Before releasing to learners, separately verify the live provider with approved adult test data, physical microphones, supported browsers, screen readers, video references and supervised learner usability.
