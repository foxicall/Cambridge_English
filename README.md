# SpeakUp

Independent English speaking practice for the six Cambridge qualifications from A2 Flyers through CPE — C2 Proficiency. No sign-in is needed. Cambridge English does not endorse this product or issue scores through it.

## Family plans and Google Play

[Open the Family preview](https://foxicall.github.io/Cambridge_English/#/plans) or open Settings and choose **Family plan · 家長方案**. On Next, use `/plans`. For Traditional Chinese, open [家長方案](https://foxicall.github.io/Cambridge_English/?lang=zh#/plans). The existing home-screen installation updates via **Update SpeakUp** from a menu. Keep site data to preserve progress.

Family adds a rolling three-activity practice week and a printable weekly recap. The choice of tasks uses the selected level and practice observations on the device. The public sample uses an empty history. Free practice, exams and reports remain available without purchase.

| Distribution | Payment experience | Access check |
| --- | --- | --- |
| GitHub Pages | Comparison and checkout preview with no charge. USD 4.99 monthly and USD 39.99 yearly are unapproved examples. | No payment API or key |
| Android Play build | Google Play Billing 9.2.1 only. No web checkout. The default unsigned bundle disables sales. | Native Play purchase token to the operator’s server, followed by Google Android Publisher verification |
| Next.js web app | Stripe hosted Checkout in test mode. Cards and eligible Google Pay wallets. Without configuration the page shows a preview. | Signed guest cookie plus a fresh check of the subscription, invoice, customer, price and period |

### Google Play preparation

Follow [Android build and signing instructions](android/README.md). Keep billing off until merchant, privacy, family, device, testing and entitlement checks are complete. The [100-item release checklist](docs/google-play-100.zh-Hant.md) separates engineering evidence from operational gates. Review the [English listing](store/en-GB/listing.md), [Traditional Chinese listing](store/zh-Hant/listing.md) and [draft privacy notice](public/privacy.html) before submission. Confirm the private support address and legal identity before publishing in a store. Screenshots come from the shared learner interface running in Chromium. Replace or reconfirm them on the final Android release.

The server accepts `POST /api/billing/play` with a product ID and purchase token from the native client. Enable the Google Play Android Developer API, grant app-specific subscription visibility and management rights, and supply `PLAY_SERVICE_ACCOUNT_EMAIL`, `PLAY_SERVICE_ACCOUNT_PRIVATE_KEY` and `PLAY_BILLING_MODE=test` on the server. Only the operator's HTTPS verifier URL and expected mode belong in Gradle. A successful HEAD request checks configuration only. It cannot establish access to actual purchases. Enable rate limits and exclude tokens, provider URLs, authorisation headers and request bodies from logs.

### Web checkout sandbox

1. Deploy Next on a stable HTTPS host. In a Stripe sandbox create one fixed, licensed, recurring Price for each interval, month and year, using one currency and no trials. Supported two-decimal prices use USD, HKD, GBP, EUR, TWD, CAD, AUD or SGD. Confirm tax handling before a production implementation.
2. Enable card payments and Google Pay in Stripe’s payment method settings where supported. Stripe hosts the payment form. It determines wallet availability from the account, country, device and wallet. Configure the Customer Portal for cancellation at the end of the paid period and disable unrelated price changes.
3. Set `BILLING_WEB_ORIGIN` to the exact scheme and host, preserving the Host header. Generate a private random `BILLING_COOKIE_SECRET` with at least 32 bytes of entropy. Set `STRIPE_SECRET_KEY` to a sandbox secret, `STRIPE_MONTHLY_PRICE_ID` and `STRIPE_YEARLY_PRICE_ID` to the two Price IDs. Never use a public build prefix. Live Stripe keys are rejected.
4. Register the signed webhook at `/api/billing/web/webhook`, set its `STRIPE_WEBHOOK_SECRET` and restart. Subscribe to `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.paused`, `customer.subscription.resumed`, `customer.subscription.deleted`, `invoice.paid` and `invoice.payment_failed`. The webhook updates a support summary from fresh provider data. It cannot grant a membership.
5. Use a private browser and sandbox payment methods only. Open `/plans`, review an interval and follow the adult confirmation. Check successful, cancelled, declined, interrupted and authentication-required orders. Verify management and cancellation. The browser checks `GET /api/billing/web/status` on entry or return. Cookies expire after 30 minutes before linking and after 30 days of inactivity once linked. Clearing cookies loses the browser association.
6. Before real sales, implement durable parent ownership, recovery, notification reconciliation, retry monitoring and support processes. The adult checkbox prevents accidental progression and does not authenticate a parent. A web preview or successful return URL cannot open the paid schedule. Keep the merchant portal accessible to subscribers when suspending new sales. For emergencies deactivate new base plans or Prices at the provider, leave the existing verification service running, and test restoration and cancellation.

### Repeatable checks

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build:static`, `npm run build:play` and `npm run build` sequentially. Start Next on port 3000 and run `node tests/plan-flows.mjs`. The browser tests simulate provider and native messages, exercise the real app UI and never need billing keys. Use `node tests/plan-flows.mjs https://foxicall.github.io/Cambridge_English/` to check only the public preview. Follow the Android guide for AAB verification.

## Try a lesson

Select A2 Flyers and **Start speaking** on a fresh profile. Listen to Ms Clara, then tell her where the dog is. Record and check your own answer, practise with someone or type “On the bench.” Try describing the kite without a hint. The second picture can be resumed locally. Use **Full A2 Flyers practice** to go straight to all four parts.

Use the home screen for practice or timed simulation, or open **Quick practice** for a single part. Choose **New activities first** or a specific part from one of 34 numbered test sets. Select **Quick drills** to answer one of 162 standalone questions. The nine topics each have three questions per level. Mixed and topic practice share a history within each profile. After you start every question in the selection, the least recently used one returns first. Picture tasks support enlargement. **Listen and retell** gives an audio-described alternative with separate progress. In a speaking session use R to hear the prompt slowly, H for practice hints, Esc to pause, or hold Space in push-to-talk mode. Use the settings button for speed, text size and spacing, contrast, motion and captions.

| Track | Sets | Timed mock | Tasks |
| --- | ---: | --- | --- |
| A2 Flyers | 10 | 7–9 minutes | Six differences, a two-way card exchange, a picture story and personal questions |
| KET — A2 Key for Schools | 8 | 8–10 minutes | Interview and five-picture discussion with a simulated partner and follow-up questions |
| PET — B1 Preliminary for Schools | 6 | 10–12 minutes | Interview, one-minute scene description, joint decision and follow-up discussion |
| FCE — B2 First for Schools | 4 | 14 minutes | Interview, two-picture comparison (60 seconds) and response (30 seconds), collaboration (2 minutes) and decision (1 minute), then abstract discussion |
| CAE — C1 Advanced | 3 | 15 minutes | Interview, comparison of two of three scenes, response to the partner, joint evaluation and decision, discussion |
| CPE — C2 Proficiency | 3 | 16 minutes | Interview, reactions to selected images and a collaborative decision, two-minute talk from a topic card, comments and discussion |

The [speaking rules and sample videos](docs/cambridge-speaking-exam-rules.md) give official timings for an individual, a pair or three candidates as applicable. The table above gives the individual Flyers time and the paired times for other levels. In these single-learner simulations a scripted partner takes the other role. The clock shows the current task or speaking phase, so a learner can finish sooner than a full pair. The timers advance after a complete turn. Learners can finish early or speak past the suggested time. Practice offers extra support after thinking time. Typed answers keep captions available. A partner can listen and check an answer without microphone permission.

## Scores and reports

### Spoken mock exam

Open [Underwater discoveries · A2 Flyers set 6](https://foxicall.github.io/Cambridge_English/?v=mock-scoring#/exam/flyers?mode=exam&set=6). Choose **Hands-free** or **Hold to talk**, leave browser recognition off and check the microphone. A grown-up can choose **Start exam and score on device**. The first use downloads about 45 MB, so Wi-Fi helps. Answer each prompt. When you ask the examiner for a fact in Part 2, confirm you asked before the examiner gives the reply. Feedback stays hidden until the end.

The microphone turns off after the final answer. Keep the page open while the speech pack checks each recording. The report shows **On-Device Estimate**, shields or a band, and the number of answers scored. **Check my answers** lets you replay a take, correct any misheard words and update the score. A grown-up can listen and rate pronunciation separately. Scores in **My progress** update in the same session. No audio or transcript goes into the backup.

**Stop and review** keeps any finished transcripts for the open report. If a download fails or you chose **Record for self-review only**, use **Score all recordings** or **Score remaining recordings** before leaving. You can also type the exact words under **Check my answers**. A partial estimate covers only answers with usable words. Speaking time and self-checks alone cannot earn shields.

If an older unscored mock is still open, keep that tab open. In another tab of the same browser, open [My progress](https://foxicall.github.io/Cambridge_English/?v=mock-scoring#/progress) and select the matching numbered mock under **Session history**. On eligible old reports, a grown-up can open **Add my answers** and enter the exact words heard under **All my recordings** in the original tab. Check all available answers before saving once. The browser cannot recover recordings after the original report closes.

### Quick practice

Try the [A2 Flyers School drill](https://foxicall.github.io/Cambridge_English/?v=local-speech#/exam/flyers?drill=flyers-drill-1&topic=School). For a private score, leave **Score my spoken answers** off. Check your microphone, start practice and record your answer. Choose **Transcribe on device**, check the words against the recording, correct any mistakes and tap **Score my answer**. **See my report** shows the **On-Device Estimate**, shields or band, feedback and a model answer. You can also type your answer without downloading anything.

The first private transcription downloads about 45 MB from the same site. Use Wi-Fi if possible. [Vosk and its small US English model](public/recognition/NOTICE.txt) run in a worker. The browser can cache the model in IndexedDB. This step keeps the recording on the device. Very quiet takes get a bounded volume boost for recognition only. Playback keeps the original audio. Transcription can miss words, particularly with different accents, children's voices or background noise. On devices with limited memory or storage, you can cancel, play the recording and type what you said.

For the [A2 Flyers picture story](https://foxicall.github.io/Cambridge_English/#/exam/flyers?part=3&set=1), add the words for each picture and finish all three turns, then select **See my report**. In supported browsers a grown-up can turn on **Score my spoken answers** before starting for automatic recognition. The browser may send audio to its speech service.

**Self-review without a score** records how independently you answered. If you choose it after recording, use **Complete your score** in the open on-device practice report. Play each recording, transcribe or type the words you said and select **Score this answer**. The score, advice and examples update in that same session. A grown-up can rate pronunciation after listening. Once you leave, earlier recordings and transcripts cannot be restored. Older self-reviews show available task prompts, tips, model answers and a link to try the activity again.

Try [a Flyers picture task](https://foxicall.github.io/Cambridge_English/#/exam/flyers?part=1&set=1&mode=practice) or [a quick drill](https://foxicall.github.io/Cambridge_English/#/exam/flyers?drill=flyers-drill-1). Choose **Type** or allow recognition with a grown-up. Submit an answer to see the score, the words that helped you, a specific next step and an example. Choose **Hear example** for British English audio. **Try saying it** lets you record and replay a private imitation. To have another answer marked, choose **Try again**.

- In practice, each submitted answer gets a check. Finish a picture story before reviewing the individual panels. A mock exam keeps all coaching hidden until the end.
- **See my report** opens a review of each attempt, including retries. The rubric uses the accepted answer for each question. Reopen a turn to play its recording if available or compare the exact transcript to the example. **Print report** includes closed turns and criterion examples. Print before leaving if you need the original words. Keep the printout private.
- **My progress → Speaking trends** shows the latest six sessions for the selected level and mode, overall and by criterion. Saved reports and backups keep scores, approved tips and references to the app's own prompts and models. Raw recordings, transcripts, quotes and personalised rewrites stay out of storage. Older saved reports cannot recover an answer that was never saved.
- The app estimates 1–5 shields for A2 Flyers and bands 0–5 for the other tracks. A blank mark means there was insufficient evidence. Only clear audio can support pronunciation. Global Achievement needs a complete performance and is separate from the average. An unrecognised recording remains available for self-review. Retry it or type what you said for a language score.

### Scoring on the device and server

GitHub Pages and private practice run the local grader directly. It uses the same rubric as the server fallback, checking task details, relevant vocabulary, length, verb forms, tense variety, connectors and turn-taking. It can miss valid paraphrases and grammar errors. No API key is needed for scores.

On the Next.js host, with adult opt-in, final WebRTC, transcription and browser recognition results and typed answers use one submission flow. The local estimate appears first. A validated online result can refine it. Invalid responses, unavailable services and timeouts leave a local report. Neither endpoint needs a key to return a local estimate. Both accept same-origin JSON and return private, non-cacheable responses.

| POST route | Request | Result |
| --- | --- | --- |
| `/api/evaluate-turn` | `{ level, mode, answer }` | Attempt score, quoted strength, advice, authored example and an optional rewrite |
| `/api/evaluate` | `{ level, mode, answers, audio? }` | Rubric with evidence and model answers, part estimates, vocabulary and turn reviews |

Use the internal level IDs `flyers`, `key`, `preliminary`, `first`, `advanced` and `proficiency`. Mode is `practice` or `exam`. The [answer schema](src/lib/server/assessor.ts) checks a known turn ID, part, prompt, text, input type, elapsed seconds, help flag and vocabulary. The server resolves trusted task details from the lesson bank. Session audio is an optional base64 WAV. See [the scoring tests](tests/scoring.test.ts) for complete requests.

## Pronunciation and microphone playback

1. On a speaking task choose **Test My Mic (Record 3s & Play Back)**. Grant microphone access, speak into the phone and watch the live volume meter. The test releases the microphone before playing your three-second recording. Tap **I can hear myself** or **Try again**. This check never uploads a recording.
2. Use HTTPS or localhost. On Android, check both the Chrome permission for this site and the Android system microphone switch. In Safari, check **Website Settings → Microphone**. If the input is silent, disconnect a headset and try again. Capture requests at least 16 kHz, echo cancellation, noise suppression and automatic gain. If the device rejects those constraints, the app retries with its defaults. The recorder tries WebM with Opus, MP4, WAV, plain WebM and the browser default. Live frames produce 16 kHz mono WAV. The learner recorder buffers the start of speech and keeps roughly 300 ms after a manual stop. Cancellation and leaving the page release the mic immediately.
3. In a learner’s current report, open **For grown-ups · Rate pronunciation** when an ungraded recording is available. Listen to each sample, confirm the evidence, select a rating and optionally choose one practice focus. A listener mark updates the practice average where there is language evidence. You can revise or remove it before leaving. Only the mark and a reviewed skill code are saved. A transcript alone cannot establish how words sounded.
4. **For grown-ups · Pronunciation lessons** links to the [14-skill pronunciation library](docs/pronunciation-reference.md). The exercises work without YouTube. External videos load only when an adult opens a link.

## Separate professional assessment workspace

[Google’s Gemini API terms](https://ai.google.dev/gemini-api/terms#age-requirements) exclude services aimed at or likely to be accessed by people under 18. A parent’s key does not make a child-facing Gemini integration eligible. The learner app never routes practice to Gemini. [Speaking assessment](https://foxicall.github.io/Cambridge_English/educator.html) is a separate professional tool for adults, with its own entry point, consent, recording flow and reports. It does not read learner profiles, accept progress backups or receive recordings from the learner app. Do not submit minors’ recordings. Use only authorised adult material, in eligible regions and with the appropriate paid service where required. Review Google’s data processing and retention terms before use.

### Test drive

- On GitHub Pages, open **Settings → AI Scoring Settings → Open educator workspace**. Confirm professional use, paste a dedicated restricted Gemini key and select **Test Connection**. The test sends one second of generated silence to Transcribe 1 and a short text prompt to the selected scoring model. It never opens the microphone. The tests can incur usage charges. Choose **Save Key**, then **Choose a task**. **Clear Key** deletes the stored key. On a shared device use a secured server deployment instead.
- On Next.js, supply the optional server secret `GEMINI_API_KEY` in `.env.local` or the Render or Vercel environment. Restart or redeploy, then open `/educator`. The browser receives the configuration status and default model ID. Live captions receive a single-use session credential. Protect the professional routes and scoring APIs with access control and quotas before sharing a server key. Adult confirmation is a consent step. It does not authenticate the caller.
- Select a level and choose a question, drill, part or mock. Record an authorised adult answer or select an audio file up to 12 MB. With a configured key, Gemini Transcribe 1 supplies the transcript automatically. Without one, enter the words for a local text estimate. **Review recording** grades the turn. In a mock, scores remain hidden until **View report**. The report includes audio observations, quotations, curated examples and practice tips linked to the relevant lessons. Print before exiting. This workspace has no saved session history.
- The static workspace calls Google directly using the `x-goog-api-key` header. The key is saved in plain text in localStorage under `speakup.educator.gemini.v1`. Other scripts on the same origin can read it, including other GitHub Pages projects on that host. Restrict the key to the Generative Language API, set website restrictions and quotas, and clear it after use. Revoke a lost key in Google AI Studio. No key is bundled, exported in a profile backup or put in a URL.

### Voice and scoring models

Set the following server defaults in the environment. Keep the key out of public build variables.

```dotenv
GEMINI_API_KEY=
GEMINI_STT_MODEL=gemini-transcribe-1
GEMINI_SCORING_MODEL=gemini-4-hydrogen
```

- **Speech recognition** uses [Gemini Transcribe 1](https://ai.google.dev/gemini-api/docs/transcribe) on both deployments. The complete recording goes to `v1beta/interactions` with `store: false`, English hints `en-GB` and `en-US`, and up to 1,000 distinct terms drawn from the current task. Verbatim mode requests word timestamps. Check the words against playback, particularly brief endings, fillers and self-corrections. Verbatim mode can still mishear speech.
- **Audio scoring** defaults to [Gemini 4 Hydrogen](https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen). Choose [Gemini 4 Neon](https://ai.google.dev/gemini-api/docs/models/gemini-4-neon) with paid quota for deeper multi-answer reviews. If the selected model is busy, choose [Gemini Helium](https://ai.google.dev/gemini-api/docs/models/gemini-helium), Google’s December 18 successor to Hydrogen. The browser remembers your selection in Settings. Each model receives the verbatim transcript, trusted task details and audio together. Structured results must pass rubric, audio evidence and quotation checks before a pronunciation score appears.
- **Live captions** are optional for each assessment. Enabling them streams 16 kHz mono PCM as you record, before you submit the answer. A single-use credential locks the session to [Gemini Transcribe Live 1](https://ai.google.dev/gemini-api/docs/live-api/live-transcribe) with the same English hints and task vocabulary. Interim words can change. A final transcription of the complete take supplies grading evidence even if captions disconnect.
- **When a model is unavailable**, check the selected project’s quota, billing and region. A failed scoring request keeps the transcript in memory for a retry. **Switch to Gemini Helium** changes the scorer for the current assessment. Select **Review recording** or **View report** again to submit. You can explicitly switch to a local estimate. No other online model or browser speech service automatically receives the recording. Silent, unclear or text-only evidence cannot support a pronunciation mark. The API’s storage controls do not override Google’s data handling terms.

### Professional API

All requests require explicit adult professional confirmation. The learner contracts remain separate. Both scoring routes and the connection test accept an optional `scoringModel` of `gemini-4-hydrogen`, `gemini-4-neon` or `gemini-helium`.

| POST endpoint | Body | Result |
| --- | --- | --- |
| `/api/stt` | Multipart fields `adultProfessional=true`, known `turnId` and `audio` file | Transcriber ID, verbatim text and word start/end times in seconds |
| `/api/educator/live` | `{adultProfessional: true, turnId}` | One short-lived single-use credential for the approved caption task |
| `/api/evaluate-turn` | `{adultProfessional: true, level, mode, answer, audio: {mimeType, data}}` | Turn feedback, pronunciation and model ID. Supply the transcript in `answer.text` or leave it empty to transcribe first |
| `/api/evaluate` | `{adultProfessional: true, level, mode, answers, clips: [{index, mimeType, data}]}` | Session rubric, pronunciation, advice and example answers |
| `/api/educator/test` | `{adultProfessional: true, scoringModel}` | Both tested model IDs on success |

Use `input: "voice"` for recorded answers. Each clip index identifies its answer starting at zero. Supply base64 bytes without a data URL prefix. Both clients accept WebM, Ogg, WAV and MP4 audio and identify audio-only MP4 as M4A. Each turn uses the full take up to 12 MB. Some hosts impose smaller limits. On Vercel keep individual recordings below 3 MB for JSON uploads. Compress longer samples to WebM or M4A before review. Full reports use all transcripts and budget 3 MB of audio on the server path or 12 MB on the direct path. Larger sets use separate excerpts from each recording.

## Question bank

[Browse all 200 activities](https://foxicall.github.io/Cambridge_English/#/practice?bank=scenarios). Filter by level, part and topic. Open a card to practise that part or select **Full mock exam** to include it in a timed paper. **Surprise me** picks an untried activity from the current results. You can always replay a particular card.

Each profile remembers when a part starts. Practice, mock exams and quick practice share this history. Automatic selection uses untried parts first, then returns to the least recently used activity in the matching pool. Opening a card without starting leaves it marked as new. The 162 quick drills have a separate history.

| Track | Part 1 | Part 2 | Part 3 | Part 4 | Activities | Pictures and cards |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A2 Flyers | 10 | 10 | 10 | 10 | 40 | 90 |
| KET — A2 Key for Schools | 15 | 20 | — | — | 35 | 115 |
| PET — B1 Preliminary for Schools | 10 | 10 | 10 | 5 | 35 | 85 |
| FCE — B2 First for Schools | 5 | 12 | 10 | 8 | 35 | 87 |
| CAE — C1 Advanced | 5 | 10 | 8 | 7 | 30 | 82 |
| CPE — C2 Proficiency | 5 | 10 | 10 | — | 25 | 55 |
| **Total** | **50** | **72** | **48** | **30** | **200** | **514** |

Each activity is one playable part. The last column counts the pictures, story panels, cards, illustrated options and mind-map branches in the main tasks. Some drawings appear in several contexts. This count excludes the gallery thumbnails, enlargements, partner response sheets and the extra story panel in timed Flyers mocks. Each activity also has its own illustrated gallery cover.

The [YouTube reference index](docs/youtube-qbank-sources.md) links each activity to one of 24 examples of exam techniques. It records what could be verified for each source. All tasks run without loading video or external artwork.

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

The routes are `/`, `/practice`, `/progress`, `/vocabulary`, `/exam/flyers`, `/exam/ket`, `/exam/pet`, `/exam/fce`, `/exam/cae` and `/exam/cpe`. For example, `/exam/pet?mode=exam&set=2` selects the second B1 mock. Adding `part=2` starts short practice of that part. Use `/practice?level=fce&bank=drills` for B2 quick drills, `/practice?bank=scenarios` for the gallery or `/exam/ket?scenario=ket-p2-10&mode=practice` for a five-picture task. Mixed papers keep the ordered activity IDs in the URL so you can repeat the same mock.

## Deploy & Test Drive

1. Connect [foxicall/Cambridge_English](https://github.com/foxicall/Cambridge_English) to your hosting account. Select the branch containing this app and use the repository root.
2. **Render** — [Create a Blueprint](https://dashboard.render.com/blueprint/new?repo=https://github.com/foxicall/Cambridge_English) using `render.yaml`. Review the paid, always-on Starter instance and any costs before applying. Supply optional secrets only for their approved uses. Remove any unused secret entries from the Blueprint if the dashboard requires a value.
3. **Vercel** — alternatively, [import the Next.js project](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ffoxicall%2FCambridge_English). Choose Node 24, use `vercel.json`, configure the server environment and deploy. Vercel serves requests on demand.
4. Open the deployment’s HTTPS URL in the phone or tablet browser. Check that `/api/realtime/session` returns a JSON configuration flag. Check a spoken prompt, microphone permission, a typed answer and a printed report. For a Codex Cloud test drive use the private HTTP preview for port 3000. Restart the production command if the temporary machine stops.

Hosting is separate from pushing the repository. Each origin has separate browser storage. Export a backup before moving from a preview to a permanent URL.

### GitHub Pages

[Open SpeakUp](https://foxicall.github.io/Cambridge_English/). In **Settings → Pages**, use **GitHub Actions** as the source. The [Pages workflow](.github/workflows/pages.yml) builds and publishes the static site on pushes to `main`. You can also run it manually from **Actions → Publish SpeakUp to GitHub Pages**. Only the contents of `dist/` are uploaded.

To refresh a home-screen installation, finish the current exercise and tap **Update SpeakUp** when offered on Home, Quick practice or My progress. The app checks the published version when you return to a menu. It never refreshes an active lesson or report. For older installations without this button, open [a fresh copy](https://foxicall.github.io/Cambridge_English/?v=local-speech) in the same browser. Saved progress stays in that browser on the same site. When moving from a private preview to Pages, export the progress backup from **My progress** and import it on the new site. Avoid clearing site data.

To check the site locally before publishing, run these commands.

```sh
npm run build:static
node tests/static.mjs
node tests/static-update.mjs
node tests/static-drill.mjs
node tests/static-mock.mjs
node tests/educator-static.mjs
```

This Vite build shares the React lessons and uses hash routes, for example `/Cambridge_English/#/exam/ket`. It offers local recording, optional browser recognition, self-checks, typed practice, partner practice and reports. The learner site has no API routes or bundled credentials. The separate adult tool uses its own optional browser key. Changing the repository path requires updating the Vite base and HTML base together.

## Privacy and voice

- Start with the default local mode. No key is necessary. The app uses in-memory audio, bundled synthetic British prompts and, for other text, a locally available English voice. Captions work when sound is unavailable. Playback depends on access to the bundled assets or a local voice. For speech recognition without a key, a grown-up can select **Score my spoken answers** in practice or **Allow browser speech recognition** in the warm-up. This uses the Web Speech API with `en-GB`. Compatible browsers with an installed English dictation pack can use the current task’s vocabulary, character names and picture keywords as recognition hints. Audio may reach the browser vendor’s service. Availability depends on browser, network and device settings.
- Tap **Check microphone** and allow access if asked. Wait for **Speak now** and the **Microphone volume** bar, then say “Hello, Ms Clara!” at a comfortable volume. The check gives you up to eight seconds once audio starts. It measures sound locally, sends nothing and switches the microphone off afterwards. If Chrome grants access but its audio processing stalls, the app tries reading the microphone directly and can decode short, temporary MediaRecorder clips in memory. If no method delivers audio, it releases the stream and retries once with the device defaults. A denied permission or a silent signal does not trigger a second request.
- On Android, if you see no bar or it stays empty, turn on **Microphone access** in Quick Settings. Under **Settings → Apps → Chrome → Permissions → Microphone**, allow access while using the app. Open the site in Chrome, tap the site controls beside the address, check **Permissions → Microphone**, then reload. If you use a Bluetooth headset, disconnect it to test the phone microphone. Close and reopen the home-screen app. Keep your site data to retain progress.
- After the check, tap **Start listening** in the warm-up or start the chosen practice or exam. The badge shows the active provider. Hands-free waits for about 2.2 seconds of silence. For push-to-talk, hold the mic button or Space while speaking. On long turns with local recording or server transcription, choose **Keep recording through pauses** to finish by tapping **I’m done**. Use push-to-talk to keep the floor during a pause with browser recognition or Realtime. Check the live caption and final transcript. If recognition fails, a notice offers playback, retry or typing. Keep audio private by leaving both online options off.
- Use made-up nicknames and fictional answers. Up to three profiles, avatars, preferences, a warm-up checkpoint, attempted drill and scenario IDs, progress observations, scores, approved advice and vocabulary live in this browser. Submitted recordings and sentence comparisons are available for the current review only. The JSON backup contains all profiles, including feedback and words. Keep it private. My progress lets a grown-up export, replace from a validated backup, print and reset progress. Delete extra profiles through the avatar menu. Clearing site data removes everything.
- To enable optional OpenAI features on Next.js, copy `.env.example` to `.env.local` locally, or use secure hosting settings. Set `OPENAI_API_KEY` only on the server and restart. Set `DEFAULT_EXAM_LEVEL` to `flyers`, `ket`, `pet`, `fce`, `cae` or `cpe`. The voice default is `DEFAULT_ACCENT=en-GB`. The example lists model overrides. Never put a secret in source control, client variables, backups or a static build.
- With a grown-up's opt-in, the browser uses a short-lived credential from `/api/realtime/session` to send microphone audio to OpenAI via WebRTC. The Realtime session requests English transcription and streams captions. If Realtime fails, MediaRecorder supplies WebM or MP4 for `/api/stt` with an English topic hint. A WAV capture covers devices without a compatible encoder. Whisper is the default. Set `OPENAI_STT_MODEL=gpt-4o-mini-transcribe` to change it. The `/api/tts` route supplies speech. The examiner and evaluation routes send relevant turns, answers and, for speech assessment, an audio sample to OpenAI. Provider processing and retention depend on the organisation's terms and settings. The local nickname is excluded. Reload to end opt-in.
- Before use by children, the operator must review consent, age requirements, retention, local law and [OpenAI's under-18 guidance](https://platform.openai.com/docs/guides/safety-best-practices/under-18-api-guidance), including Zero Data Retention requirements for personal data. Keep online features disabled unless the deployment and chosen endpoints meet those requirements. An in-app checkbox does not verify guardianship. For a shared AI deployment, place the app behind an authenticated gateway with per-user quotas, spending controls and no request-body logging. Built-in origin checks, input limits and per-process throttles alone cannot secure a public paid API.

## Lesson design and evidence

[The speaking tutor specification](docs/SPEAKING_TUTOR.md) guides the rainy park exercise, fresh transfer prompts, five habits, private review, human checks, optional adult resources, visual alternatives and picture counts. The timed Flyers mock follows the paper handbook with five panels and five personal questions. Full practice uses a four-panel story and eight personal questions. Quick story drills also use four panels. The exchange has a worked example and five facts in each direction. Official demonstration links and examiner notes are in the grown-up section. No external player is loaded. Original lesson art is inline SVG. The level art and three realistic B1 scenes were generated for the app. See [British speech credits](public/speech/CREDITS.txt) and the optional regeneration instructions in `scripts/voice/generate.py`.

The [rules document](docs/cambridge-speaking-exam-rules.md) also supplies the official track names, part names, examiner handovers, clocks and assessment scales to both builds. After editing the tables run `npm run rules:sync` and commit `src/data/speaking-rules.json` with the document. Tests reject drift. Global Achievement is assessed across a full paired-format mock with enough evidence. CAE and CPE report grammar and vocabulary separately.

Independent, supported, retry and unobserved attempts are tracked separately from language feedback. Habit suggestions use fresh items from recent sessions. A grown-up can choose another habit. Reports use practice estimates only. A short answer can earn a task score. A single drill cannot establish a learner’s overall proficiency. Pronunciation requires usable audio assessment. The app never derives a Cambridge result or pass probability from habit counts. Speaking time counts recorded answers in completed sessions, excluding typing and unrecorded conversations.

### Adding an activity

Edit the level module under `src/data/exams/qbank/`. Keep published IDs stable for saved progress. The scenario builder derives the prompts, vocabulary, model answer and visual metadata from each script. Use an ID from the source index and add any new art to `src/components/illustrations/`. Run `npm run bank:sync` to refresh the lightweight gallery index. The app imports scripts on demand by level. Regenerate speech for changed prompts using `scripts/voice/generate.py` and include the updated index and audio packs in the same release.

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
node tests/educator-static.mjs
npm run test:bank-browser
```

Playwright uses the installed Chromium at `/usr/bin/chromium` when available. Set `CHROMIUM_PATH` to override. Browser checks cover 34 numbered mocks, six mixed mocks, 200 individual activities, drill rotation, images, keyboard controls, accessibility scans, reports, backup and synthetic microphone input. Unit tests check the exam bank, timing, hints, scoring, speech packs, storage and provider contracts. Provider tests intercept requests. Before releasing to learners, separately verify the live provider with approved adult test data, physical microphones, supported browsers, screen readers, video references and supervised learner usability.
