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
- **First-run mini-lesson** in your target language, followed by a spoken greeting using your name.
- **458 offline phrase recordings** voiced with Sarvam Bulbul, including “Good morning” in all ten target languages.
- **AI Coach** for practical translations, meanings, pronunciation, and usage, with compact answer cards, audio buttons, and recent chat history saved in the browser.
- **Spoken pronunciation checks** with Sarvam Saaras, automatic silence detection, and close-answer spelling hints for typed answers.
- **4 chapters per route**: lessons, recall tests after every three lessons, guided and solo practice rides, phrase tickets, and a quick revision quiz.
- **Automatic phrase audio**, replay buttons, sound-effect toggle, saved per-route progress, and reduced-motion support.

[![Preview of the Parley demo video](docs/video/preview.gif)](docs/video/parley-day-1.mp4)

**[Watch the demo video](docs/video/parley-day-1.mp4)** (57 seconds, with sound). It shows what was built on day 1 of the hackathon.

[Quick start](#quick-start) · [How it works](#how-it-works) · [AI language coach](#ai-language-coach) · [Built with Sarvam](#built-with-sarvam) · [Tests](#tests) · [Hackathon status](#hackathon-status)

## Quick start

You need [Node.js 24](https://nodejs.org/) and [Git](https://git-scm.com/). The course runs without an account or an API key. Set a [server-side API key](#api-key) to enable Coach replies and audio, spoken pronunciation checks, and Sarvam-powered name greetings.

```sh
git clone https://github.com/0xPolybit/sarvam-ai-hackathon.git
cd sarvam-ai-hackathon
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start onboarding.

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

### Start with your first phrase

1. Choose the language you speak, your interface language, and a suggested language to learn.
2. Hear “Good morning” in the language you're learning, match it to its meaning, and type it from memory.
3. Enter your name and tap **Say it back** to hear your greeting. Tap **Continue** to open **Your route**.

The browser saves your language choices, name, and lesson progress. Reloading partway through onboarding resumes at the saved step. When Sarvam is configured, the greeting sends your name and interface language to the server for speech synthesis. If the request fails or no key is configured, Parley uses browser speech synthesis where available.

### Learn from what you know

A Bengali speaker and a Hindi speaker see different explanations of the same Kannada phrase. In each seven-step lesson, you hear the phrase, connect it to your language, match its meaning, build it from pieces, type it once, and then answer the remaining recall prompts by speaking. Each module keeps one typed phrase answer and uses voice for the other phrase steps. Typed answers that are close but misspelled get a spelling hint. Spoken answers are recorded in the browser and checked with Sarvam Saaras speech-to-text. If a spoken answer misses in a lesson, checkpoint, or solo ride, Prism compares the recognized text with the intended meaning. A confident result adds a retry hint. The existing answer check still determines whether you advance. Phrases you miss come back in later lessons.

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

Getting around ends in a practice auto or taxi. The driver answers what you say, and asking for less brings the fictional fare down. The second ride goes somewhere new; you type the first line and say the remaining lines without hints.

![Bargaining the practice fare from ₹250 to ₹210](docs/screenshots/ride.png)

### Keep your tickets

Every lesson earns a phrase ticket. Open one in **My tickets** to hear it again and see its meaning and the date you earned it. **Start practice** gives you a 50/50 chance of a word quiz or **One more situation**. The quiz reviews up to four earned tickets. The situation gives you two turns to play out a short scene inspired by an earned phrase, with one typed reply, one spoken reply, and a two-minute limit. Gemma 4 on Token Factory creates the scene and Prism scores progress toward the goal. If a scene cannot load, the word quiz opens instead.

Progress is saved in your browser, separately for each route and chapter. The speaker button in the top bar mutes all sound. Animations respect your device's reduced-motion setting.

## Built with Sarvam

| Product | What it does here | Where it runs |
| --- | --- | --- |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Voices 458 lesson, onboarding, and ride clips, the personalized onboarding greeting, and Coach audio buttons | Phrase clips play locally. Live speech uses `/api/say` and `/api/speak` |
| [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/models/sarvam-105b) | Explains phrases and checks whether Coach requests and replies stay within Parley's scope | Live via `/api/coach` |
| [Mayura and Sarvam Translate](https://docs.sarvam.ai/api-reference/text/translate-text) | Mayura handles direct translations, with Sarvam Translate used for Urdu. Transliteration writes Coach pronunciations in the app language script. Sarvam Translate also helped draft the committed course translations and Urdu pronunciation text | Live in Coach and offline during content preparation |
| [Document AI](https://docs.sarvam.ai/doc-ai/parse/overview) | Reads text from photos of signs, menus, tickets, notices, and handwritten notes in Coach | Live via `/api/read-photo` |
| [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) | Turns a short recording into editable text in Coach | Live via `/api/dictate` |
| [Token Factory](https://docs.sarvam.ai/api/token-factory/models/gemma-4-31b) | Gemma 4 creates two-turn roleplays for ticket practice | Live via `/api/situation` |
| [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) | Compares a missed spoken answer with the expected meaning and chooses a retry hint when confident. Scores progress in ticket roleplays | Live via `/api/stt/retry` |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes spoken phrase answers to check pronunciation in lessons, tests, the solo ride, and the ticket quiz | Live via `/api/stt`; also available through [`sarvam:transcribe`](scripts/transcribe.mjs) |

Provider requests use [`server/sarvam.ts`](server/sarvam.ts), which keeps the API key on the server.

### Phrase recordings

The 458 recordings cover lesson phrases, joke replies, ride destinations, and the ten onboarding greetings. Phrases play as they appear and again after a right answer, and the speaker button beside a phrase replays it. Storing them means that practice makes no API calls. The Urdu recordings are spoken by a Hindi Bulbul voice from Hindi pronunciation text, because Sarvam's text-to-speech API does not yet offer an Urdu voice.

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

Clips can be up to 30 seconds. Use `bn-IN`, `gu-IN`, `hi-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `ta-IN`, `te-IN`, or `ur-IN`.

### API key

Coach replies and audio, Sarvam name greetings, pronunciation checks, and the `--live` recording and transcription commands use Sarvam credits. Set the key in `.env.local`, which Git ignores, or in your host's server environment. Restart the dev server after adding the key. The course and recorded audio still work without a key; microphone answers need the key and microphone permission.

```dotenv
SARVAM_API_KEY=your_key_here
```

## AI language coach

Open **Coach** from the bottom navigation. Choose a suggested question or type your own. For example, ask it to translate "How much is the fare?" or explain when to use a greeting. A plain phrase shows only its translation, the pronunciation in your app language, and a listen button. Other answers stay to one or two short sentences, with route-language words shown inline with their pronunciation and a listen button. Server-side checks screen each request and proposed reply for relevance. Out-of-scope requests receive a reminder of what Coach can help with.

Up to 12 recent messages are saved in this browser for each route and interface language. **New chat** clears that conversation. Parley sends recent messages to Sarvam when you ask for a reply.

Use the microphone beside **Send** to open **Say it, then edit it**. Record up to 25 seconds in a language you select or let Dictate detect it. Edit and copy the result, or use it in the Coach composer and send it yourself. The recording goes to Sarvam for transcription. Parley only saves the text in chat history if you send it.

Set `SARVAM_API_KEY` on the Next.js server to enable the coach. Sarvam 105B handles tutoring and topic checks. Direct translations use Mayura, or Sarvam Translate for Urdu. Coach pronunciations use Sarvam transliteration, and listen buttons use Bulbul through `/api/speak`. Chat needs an internet connection and uses live Sarvam credits. The endpoint limits requests per server instance. Use a deployment-level rate limit or provider budget for public hosting.

### Read a photo

In **Coach**, choose **Read a photo** and select a JPG or PNG up to 4 MB. Tap **Read text** to send it to Sarvam Document AI. Use **Ask Coach** on any extracted line to draft a question about it. Review the draft before sending. The photo and scan results stay out of local chat history. A question you send is saved like any other Coach message.

## Project structure

| Path | Contents |
| --- | --- |
| `app/` | Screens, illustrations, animation, and sound playback |
| `lib/` | Course state, answer checking, review, and fare rules |
| `content/` | Phrases, target-language courses, route suggestions, translations, chapters, and interface text |
| `server/`, `scripts/` | Sarvam client and the recording and transcription commands |
| `brand/` | Colours, type, and motion values |
| `public/` | Phrase recordings (458 WAV files) and sound effects |

Parley uses Next.js, React, and TypeScript. The brand sheet is at [/brand](http://localhost:3000/brand) in the running app. [DESIGN.md](DESIGN.md) explains the design rules and how the screens could move to React Native.

## Tests

```sh
npm test                          # content, route suggestions, recordings, fare rules, mocked Sarvam calls
npm run build
npx playwright install chromium
npx playwright test               # routes and lessons in a real browser
```

The browser tests run against the production build, so build first. Set `PW_BROWSER` to use a Chromium that is already installed. [GitHub Actions](https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml) runs the same checks on every push to `main`. The suite includes 19 Node tests and 44 Playwright browser tests. It covers first-run progress, Coach history, refusals and photo reading, audio coverage, speech transcript matching, and the learning routes. Provider calls are mocked in the tests.

## Hackathon status

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) in the **Learn a New Skill** track (Resolution 04). Scoring follows the [points breakdown](https://www.sarvam.ai/year-end-hackathon#points); there is no maximum score.

| Points area | How it scores | Where Parley stands |
| --- | --- | --- |
| Project stage | Started **10** · Building **30** · Shipped **50** | **Building (30)**: public repo calls Sarvam APIs and the core experience works end to end; demo video and README setup steps are in place. Final submission is still to be sent for Shipped. |
| Sarvam products | **10** each for the first 3 products a feature really uses, then **5** each | **6 integrated product families**: **Bulbul** (recordings, greeting, Coach audio), **Sarvam 105B** (Coach explanations and checks), **Mayura / Sarvam Translate** (translation and transliteration), **Saaras** (spoken phrase transcription), **Prism** (retry hints), **Document AI** (reading photos). |
| Build streak | **5** per day you commit, **15** bonus for all 5 days | Commit daily through Dec 30; 5/5 days would earn 25 + 15 = 40. |
| Indian languages | **2** per language that works, up to 10 languages | **10 languages (20 max)**: Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu, and Urdu all work as home and target languages. |
| Live link | **10** once | Not available yet. |
| Demo video + README | **10** for a demo video; **5** more for a README with clear setup steps | **15**: [Day 1 walkthrough](docs/video/parley-day-1.mp4) (57 seconds, with sound; shows the build before the ten-language expansion) plus the [Quick start](#quick-start) and [API key](#api-key) setup steps. Refresh the video for the final submission. |
| Project score | **0–50** from judges, up to 10 each on five questions | Evidence below; final score comes from review. |
| Social posts | **4** each, up to **5** per day | Share progress on X, LinkedIn, or Instagram with `@SarvamAI`, `@SarvamForDevs`, and `#SarvamYearEndHackathon`, then add the link in the hackathon update form. |
| Product feedback | **10** once | [Submit Sarvam product feedback](https://tally.so/r/EqK2bo) with the registered email when ready. |

**Judge review focus**

- **Does it work?** Onboarding, lessons, voice checks, rides, tickets, and Coach work end to end with saved progress.
- **Sarvam depth:** Four Sarvam product families power audio, speech recognition, translation, transliteration, and tutoring rather than a single isolated call.
- **Usefulness:** It teaches everyday phrases for a new Indian city using the learner's own language.
- **Originality:** Route suggestions come from Census C-17 bilingualism, and explanations adapt to the learner's home language.
- **Polish:** Mobile-first interface, 458 offline recordings, reduced-motion support, setup steps, tests, and a demo video.

**Next**

- Publish a live link and refresh the demo video for all ten languages.
- Get fluent-speaker review for new phrases, machine-drafted translations, and explanations.
- Send the final submission once the submission form is shared.

The [original plan](docs/PLAN.md) records the first idea and early phrase sources. Some of it has changed since.
