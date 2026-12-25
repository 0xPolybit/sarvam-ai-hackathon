# Parley

Choose your home language, then your destination.

| Home language | Destination options |
| --- | --- |
| Bengali | Bengaluru (Kannada) or Delhi (Hindi) |
| Hindi | Bengaluru (Kannada) or Kolkata (Bengali) |

Use Node 24 and run `npm ci`, then `npm run dev`. Open http://localhost:3000.
The language switch on the path keeps separate ticket collections in this browser.
Progress saves after each lesson. Type in the target script or use the Latin spelling on each ticket.
The rematch changes MG Road to Brigade Road, Saket to Rohini, or Park Street to Gariahat. Fares are fictional.

This prototype uses scripted text responses. No microphone, audio, account, API key or Sarvam requests are needed.
The interface is partly English. Native speakers have not reviewed the lessons. The Delhi and Kolkata phrases are drafts for bilingual testing and have not been independently sourced.
See [the plan](docs/PLAN.md) for phrase source codes and the proposed voice workflow.

Run `npm test` for rules and content checks. For the phone-width tests, run
`npx playwright install chromium`, `npm run build` and `npx playwright test`.
Set PW_BROWSER to use an existing Chromium executable.
## Sarvam development

The Node adapter in `server/sarvam.ts` implements Saaras v4 transcription and Bulbul v4 Flash speech synthesis for Kannada, Hindi and Bengali. The app still uses silent practice. The adapter has no browser-facing route.

`npm test` verifies the adapter with an injected mock transport. To preview the local transcription command without an API call, run `npm run sarvam:transcribe -- clip.wav bn-IN`.

For an authorized live transcription, add `--live` and supply a real audio file of up to 30 seconds. This sends one request using `SARVAM_API_KEY` from the server environment or the ignored `.env.local`. Output is local JSON containing the transcript. Use `hi-IN` for Hindi or `kn-IN` for Kannada.

See Sarvam’s [transcription reference](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and [speech synthesis reference](https://docs.sarvam.ai/api-reference/text-to-speech/convert).
