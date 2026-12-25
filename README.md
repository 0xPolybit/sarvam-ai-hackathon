<p align="center">
  <img src="app/icon.svg" width="80" height="80" alt="Parley logo">
</p>

<h1 align="center">Parley</h1>

<p align="center">Learn the words for your next ride.</p>

<p align="center">
  <a href="https://www.sarvam.ai/year-end-hackathon#update"><img alt="Sarvam Year-End Hackathon" src="https://img.shields.io/badge/Sarvam-Year--End%20Hackathon-075944"></a>
  <img alt="Track: Learn a New Skill" src="https://img.shields.io/badge/Track-Learn%20a%20New%20Skill-ffcb39">
  <a href="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-417e38">
  <img alt="Next.js and TypeScript" src="https://img.shields.io/badge/Next.js-TypeScript-20211f">
</p>

Parley is a mobile-first web app for practising everyday conversations in Indian languages. It uses a language you already know to teach useful phrases for your destination, starting with how to take an auto or taxi.

## Try a ride

| You speak | You can practise |
| --- | --- |
| Bengali | Kannada in Bengaluru or Hindi in Delhi |
| Hindi | Kannada in Bengaluru or Bengali in Kolkata |

1. Pick your home language, your app language, and your destination. The same Kannada phrase gets a different explanation for a Hindi speaker and a Bengali speaker.
2. Match meanings, assemble phrases, and type them in the target script or Latin letters. Missed phrases return in later lessons.
3. Take a guided ride, then try a rematch to a different destination without hints. Your answers change the driver's response and the fictional fare.

Buttons and instructions can use Hindi, your home language, or English. Meanings and explanations follow the app language. Examples still compare the language you know with the one you’re learning. You can change the app language from the button in the top bar.

Choose a topic in **Chapters** to make it your active course in **Your route**. Getting around is the default chapter. Its 15 lessons and five tests lead to a guided ride and a solo ride. Each other chapter has nine lessons and three tests. After every three lessons, translate all three phrases from memory to unlock the next group. Retries are allowed. The result shows how many answers were correct on the first try.

Progress and tickets are saved separately for each chapter and language pair. Existing ride and Getting around progress are combined when you open the chapter. Previously opened phrase notes do not count as completed lessons.

Earn phrase tickets as you go. Progress and tickets are saved in your browser separately for each route. Practice works without a microphone, account, or API key. Phrases play their recordings automatically as they appear and after a right answer, and you can tap the speaker button beside a phrase to hear it again. Short sound effects play from local files. Use the speaker button in the header to mute all sound. The browser remembers your choice.

## Installation

Install [Node.js 24](https://nodejs.org/) and [Git](https://git-scm.com/), then run the following commands.

```sh
git clone https://github.com/0xPolybit/sarvam-ai-hackathon.git
cd sarvam-ai-hackathon
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose a language pair to start the first lesson.

## Brand and design

The brand sheet is a page in the app. Start the server and open [/brand](http://localhost:3000/brand) for the logo, Pom the mascot, colours, type and components. [DESIGN.md](DESIGN.md) holds the rules behind it and how each part carries over to React Native. Every value lives in [`brand/tokens.ts`](brand/tokens.ts).

## Sarvam integration

The server-side speech adapter lives in [`server/sarvam.ts`](server/sarvam.ts). Both integrations have mocked contract tests. Every word and phrase used in the current courses is recorded with Bulbul and served locally; the app makes no speech API calls at runtime.

| Sarvam product | Implemented in this repo |
| --- | --- |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes a short clip in Bengali, Hindi, or Kannada. A local command exercises the adapter. |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Records unique phrases once in Kannada, Hindi, and Bengali with native Bulbul voices and saves WAV files. The app plays them from local storage. |

### Phrase audio

Audio is grouped by target language in `public/audio/{kn,hi,bn}/` and named by a short SHA-1 hash of the phrase. `content/audio.json` maps each exact native phrase to its file for each language. `lib/audio.ts` looks up the recording for a phrase, and `tests/audio.mjs` checks that every phrase in the courses, chapters, joke replies, and solo-ride rematches has a valid WAV file.

Preview which phrases would be recorded without calling the API:

```sh
npm run sarvam:record
```

Record only missing phrases (`--lang` limits a run to `kn`, `hi`, or `bn`):

```sh
npm run sarvam:record -- --live
npm run sarvam:record -- --live --lang kn
```

The recorder skips phrases whose file already exists, so re-running it only fills gaps when new content is added. It uses the `chaitra_kn_conversation`, `simran_hi_conversation`, and `roopa_bn_conversational` voices and updates the manifest after each saved clip.

Preview the transcription command without sending audio or making an API call.

```sh
npm run sarvam:transcribe -- clip.wav bn-IN
```

For an authorized live transcription, set `SARVAM_API_KEY` in your environment or create a local `.env.local` with this setting.

```dotenv
SARVAM_API_KEY=your_key_here
```

Keep that file local. Git ignores it. With a real audio file of up to 30 seconds, `npm run sarvam:transcribe -- clip.wav bn-IN --live` sends one request and prints the transcript as local JSON. Use `hi-IN` for Hindi or `kn-IN` for Kannada.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npx playwright test
```

The unit suite covers course content, recorded audio coverage, fare rules, and mocked speech requests. The browser suite covers all four routes, including saved progress, review, phrase playback, and reduced-motion behavior. Set `PW_BROWSER` if you want Playwright to use an existing Chromium executable.

## Hackathon update

- **Track** · Learn a New Skill
- **Repository** · [0xPolybit/sarvam-ai-hackathon](https://github.com/0xPolybit/sarvam-ai-hackathon)
- **Progress** · The core ride and all four language routes are playable locally. A hosted demo or demo video is pending.
- **Sarvam products integrated in code** · Saaras and Bulbul

Sarvam’s [leaderboard update form](https://www.sarvam.ai/year-end-hackathon#update) asks for the public repository, the email used to register on Luma, and at least one Sarvam product used. Live and video links are optional there. Final submission instructions are shared separately on Discord. [Hackathon FAQ](https://www.sarvam.ai/year-end-hackathon/faq)

The Delhi and Kolkata phrases are drafts for bilingual review. See the [project plan](docs/PLAN.md) for phrase sources and planned voice work.