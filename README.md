<p align="center">
  <img src="app/icon.svg" width="80" height="80" alt="Parley logo">
</p>

<h1 align="center">Parley</h1>

<p align="center">Learn the words for your next ride.</p>

<p align="center">
  <a href="https://www.sarvam.ai/year-end-hackathon#update"><img alt="Sarvam Year-End Hackathon" src="https://img.shields.io/badge/Sarvam-Year--End%20Hackathon-075944"></a>
  <img alt="Track: Learn a New Skill" src="https://img.shields.io/badge/Track-Learn%20a%20New%20Skill-ffcb39">
  <a href="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Indian languages: 10" src="https://img.shields.io/badge/Indian%20languages-10-0a7a5a">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-417e38">
  <img alt="Next.js and TypeScript" src="https://img.shields.io/badge/Next.js-TypeScript-20211f">
</p>

Parley is a mobile-first web app for the conversations you need in a new Indian city. Choose any of ten Indian languages you already know, follow the learning routes suggested for that language, hear short everyday phrases out loud, then put them to use in an auto.

**Highlights**

- **10 Indian languages** as home and target languages: Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu, and Urdu.
- **42 suggested routes**, based on Census C-17 bilingualism and kept alongside the original Bengali and Hindi → Kannada routes.
- **10 interface languages + English**, with translated buttons, lessons, meanings, and explanations.
- **448 offline phrase recordings** voiced with Sarvam Bulbul, so practice makes no API calls and needs no key.
- **4 chapters per route**: lessons, recall tests after every three lessons, guided and solo practice rides, phrase tickets, and a quick revision quiz.
- **Automatic phrase audio**, replay buttons, sound-effect toggle, saved per-route progress, and reduced-motion support.

[![Preview of the Parley demo video](docs/video/preview.gif)](docs/video/parley-day-1.mp4)

**[Watch the demo video](docs/video/parley-day-1.mp4)** (57 seconds, with sound). It shows what was built on day 1 of the hackathon.

[Quick start](#quick-start) · [How it works](#how-it-works) · [Built with Sarvam](#built-with-sarvam) · [Tests](#tests) · [Hackathon status](#hackathon-status)

## Quick start

You need [Node.js 24](https://nodejs.org/) and [Git](https://git-scm.com/). You don't need an account or an API key, because the phrase recordings are included.

```sh
git clone https://github.com/0xPolybit/sarvam-ai-hackathon.git
cd sarvam-ai-hackathon
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), choose the language you speak, and start the first lesson with your sound on.

## Why Parley

If you move from Kolkata to Bengaluru, you need to tell a driver where to go on your first day. Most courses teach everyone the same way. Parley changes the explanation to suit the language you already speak, and each lesson teaches a phrase you can use that day.

| You speak | Suggested routes |
| --- | --- |
| Hindi | Urdu, Marathi, Bengali, Kannada |
| Bengali | Hindi, Odia, Urdu, Kannada |
| Marathi | Hindi, Kannada, Gujarati, Telugu |
| Telugu | Hindi, Tamil, Kannada, Marathi, Odia |
| Tamil | Telugu, Kannada, Hindi, Malayalam, Urdu |
| Gujarati | Hindi, Marathi, Urdu, Tamil |
| Urdu | Hindi, Kannada, Telugu, Marathi, Tamil |
| Kannada | Hindi, Telugu, Tamil, Marathi |
| Odia | Hindi, Telugu, Bengali |
| Malayalam | Hindi, Tamil, Kannada, Marathi |

The suggestions follow the languages each group most commonly reported knowing in Census C-17, limited to the ten languages Parley supports. The original Kannada routes for Bengali and Hindi speakers stay alongside them.

The interface can be used in English, Hindi, or any of the ten home languages. The app language chooser offers Hindi, the selected home language, and English (Hindi and English for Hindi speakers), and you can change it at any time from the button in the top bar.

## How it works

### Learn from what you know

A Bengali speaker and a Hindi speaker see different explanations of the same Kannada phrase. In each seven-step lesson, you hear the phrase, connect it to your language, match its meaning, build it from pieces, and type it from memory. Answers can be in the local script or Latin letters. Phrases you miss come back in later lessons.

![The same Kannada phrase explained in Bengali and in Hindi, beside the ticket collection](docs/screenshots/bridge.png)

### Follow a chapter

Each chapter is a road with a milestone for every lesson. After every three lessons, a test asks for all three phrases from memory before the road continues.

| Chapter | Lessons | Tests | You learn to |
| --- | --- | --- | --- |
| Getting around | 15 | 5 | Greet a driver, agree a fare, ask for directions, and buy a ticket. Ends with two rides |
| Local sayings | 9 | 3 | Use everyday expressions, a proverb, and a joke |
| Family relations | 9 | 3 | Talk about your family |
| Customs | 9 | 3 | Thank, apologize, welcome, and decline politely |

All routes have the same chapters, with the phrases taught in the target language you pick.

![Choosing from ten home languages, suggested routes in the city picker, and a Tamil lesson with playback](docs/screenshots/overview.png)

### Take the ride

Getting around ends in a practice auto or taxi. The driver answers what you say, and asking for less brings the fictional fare down. The second ride goes somewhere new, and you type every line without hints.

![Bargaining the practice fare from ₹250 to ₹210](docs/screenshots/ride.png)

### Keep your tickets

Every lesson earns a phrase ticket. Open one in **My tickets** to hear it again and see its meaning and the date you earned it. **Revise** starts a quick quiz on up to four random tickets from the current chapter.

Progress is saved in your browser, separately for each route and chapter. The speaker button in the top bar mutes all sound. Animations respect your device's reduced-motion setting.

## Built with Sarvam

| Product | What it does here | Where it runs |
| --- | --- | --- |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Voices every phrase the app teaches in Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, and Telugu, plus a Hindi voice for Urdu (Bulbul has no Urdu voice yet). Produce all 448 recordings with the `sarvam:record` command | Recorded once, committed to the repo, and played locally throughout the app |
| [Sarvam-Translate](https://docs.sarvam.ai/api-reference/text/translate-text) | Produces the Hindi pronunciation text for the Urdu recordings and drafts the interface, meaning, and explanation translations for the added app languages | Offline content generation and live Urdu translation in Coach |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes a short clip in a supported language | Command line only ([`sarvam:transcribe`](scripts/transcribe.mjs)); speaking practice isn't in the app yet |

The speech calls use the server-side client in [`server/sarvam.ts`](server/sarvam.ts), so the API key never reaches the browser.

**Sarvam products used:** Bulbul is used by the app's core learning experience for every phrase recording. Sarvam-Translate was used offline for the committed Urdu pronunciation text and the new app-language translations. Saaras is integrated as a local transcription command, not yet as an in-app feature.

### Phrase recordings

The 448 recordings cover every lesson phrase, joke reply, and ride destination across all ten target languages. Phrases play as they appear and again after a right answer, and the speaker button beside a phrase replays it. Storing them means that practice makes no API calls. The Urdu recordings are spoken by a Hindi Bulbul voice from Hindi pronunciation text, because Sarvam's text-to-speech API does not yet offer an Urdu voice.

Files are grouped by language in `public/audio/{bn,gu,hi,kn,ml,mr,or,ta,te,ur}/`, and [`content/audio.json`](content/audio.json) maps each phrase to its file. The app-language translations live in [`content/translations.ts`](content/translations.ts), route suggestions in [`content/languages.ts`](content/languages.ts), and the newer target-language courses in [`content/targets/`](content/targets/). After adding a phrase to the course, check what is missing and then record it:

```sh
npm run sarvam:record                       # count missing recordings, no API calls
npm run sarvam:record -- --live             # record them, uses Sarvam credits
npm run sarvam:record -- --live --lang mr   # one language: bn, gu, hi, kn, ml, mr, or, ta, te, or ur
```

### Transcribe a clip

```sh
npm run sarvam:transcribe -- clip.wav bn-IN          # preview, no API call
npm run sarvam:transcribe -- clip.wav bn-IN --live   # send one request
```

Clips can be up to 30 seconds. Use `bn-IN`, `gu-IN`, `hi-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `ta-IN`, or `te-IN`.

### API key

Only the `--live` commands need a key. Put it in `.env.local`, which Git ignores:

```dotenv
SARVAM_API_KEY=your_key_here
```

## AI language coach

Open **Coach** from the bottom navigation to ask about practical phrases, meanings or translations for your route. The recent conversation is stored in your browser. Starting a new chat clears that history. The app sends recent messages to Sarvam when you ask for a reply.

Set `SARVAM_API_KEY` on the Next.js server to enable the coach. Sarvam 105B handles tutoring and topic checks. Direct translations use Mayura, or Sarvam Translate for Urdu. Chat needs an internet connection and uses live Sarvam credits. The endpoint limits requests per server instance. Use a deployment-level rate limit or provider budget for public hosting.

## Project structure

| Path | Contents |
| --- | --- |
| `app/` | Screens, illustrations, animation, and sound playback |
| `lib/` | Course state, answer checking, review, and fare rules |
| `content/` | Phrases, target-language courses, route suggestions, translations, chapters, and interface text |
| `server/`, `scripts/` | Sarvam client and the recording and transcription commands |
| `brand/` | Colours, type, and motion values |
| `public/` | Phrase recordings (448 WAV files) and sound effects |

Parley uses Next.js, React, and TypeScript. The brand sheet is at [/brand](http://localhost:3000/brand) in the running app. [DESIGN.md](DESIGN.md) explains the design rules and how the screens could move to React Native.

## Tests

```sh
npm test                          # content, route suggestions, recordings, fare rules, mocked Sarvam calls
npm run build
npx playwright install chromium
npx playwright test               # routes and lessons in a real browser
```

The browser tests run against the production build, so build first. Set `PW_BROWSER` to use a Chromium that is already installed. [GitHub Actions](https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml) runs the same checks on every push to `main`. There are 9 Node tests (content, route suggestions, audio coverage, fare rules, mocked Sarvam calls) and 39 Playwright browser tests. None of the tests call Sarvam.

## Hackathon status

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) in the **Learn a New Skill** track (Resolution 04).

| Points area | Where Parley stands |
| --- | --- |
| Project stage | **Building**: the public repo calls Sarvam APIs and the demo video shows the app working; final submission details still need to be sent |
| Sarvam products | **Bulbul v4 Flash** powers all 448 in-app phrase recordings; **Sarvam-Translate** was used offline for Urdu pronunciation text and interface/lesson translations; **Saaras v4** is available through the CLI transcription command only |
| Indian languages | **10 languages** work in the app: Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu, and Urdu |
| Setup | Quick start above needs only Node.js 24 and Git; no account or API key is required |
| Demo video | [Day 1 walkthrough](docs/video/parley-day-1.mp4) (57 seconds, with sound; shows the build before the ten-language expansion) |
| Live link | Not available yet |
| Next | Publish a live link, refresh the demo video for all ten languages, add in-app speaking practice with Saaras, and get fluent-speaker review |
| Needs review | New phrases, machine-drafted translations, and explanations haven't been checked by fluent speakers yet |

The [original plan](docs/PLAN.md) records the first idea and early phrase sources. Some of it has changed since.
