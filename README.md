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

Parley is a mobile-first web app for speaking and exploring in a new Indian city. Choose up to three of ten Indian languages you already know, learn everyday phrases, and practise them in an auto or a street conversation. Explore real places in your route city and try a signature dish at home.

**Highlights**

- **10 Indian languages** as home and target languages: Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu, and Urdu.
- **Up to three languages you know**, with **42 route suggestions** combined across your choices, based on Census C-17 bilingualism and kept alongside the original Bengali and Hindi → Kannada routes. Languages you already know are left out of the suggestions.
- **Distinct landmark illustrations** for every learning destination, from Delhi's India Gate and Mumbai's Gateway of India to Bengaluru's Vidhana Soudha and Fort Kochi's Chinese fishing nets.
- **10 interface languages + English**, with translated buttons, lessons, meanings, and explanations. Onboarding starts in English, and you can change the interface language under **Change route** after setup.
- **First-run mini-lesson** in your target language, followed by a spoken greeting using your name.
- **458 offline phrase recordings** voiced with Sarvam Bulbul, including “Good morning” in all ten target languages.
- **Speech and listening skips** keep lessons moving when you can’t use the microphone or hear the audio.
- **One-minute voice ride** for practicing destinations and fares with a Hindi-speaking driver.
- **AI Coach** for practical translations, meanings, pronunciation, and usage, with compact answer cards, audio buttons, and recent chat history saved in the browser.
- **Audio-only listening practice** at the end of each lesson. Hear a phrase, replay it as needed, and choose the matching answer.
- **Spoken phrase checks** with Saaras and automatic silence detection. Prism gives specific retry hints, and typed answers get feedback for near misses.
- **Dubbed auto conversation** in Hindi and Kannada, with a transcript and a quick listening question in Getting around.
- **4 illustrated chapters per route** with milestone maps, recall tests after every three lessons, and guided and solo rides.
- **Explore the City and Street Challenge** take you to a chai stall, market, railway station, or restaurant for recorded phrases and a conversation that responds to what you say.
- **Parley Passport** tracks chapter stamps, street tickets, achievements, and daily streaks. You can download a card to share.
- **City Guide and illustrated recipes** cover 30 real places and 10 regional dishes. Place cards link to Google Maps for directions and current reviews.
- **Ticket practice** randomly opens a quick review of up to four earned phrases or a two-minute [roleplay](#keep-your-tickets) with a Convince meter.
- **Coach tools** read signs, menus, and tickets from [a photo](#read-a-photo), and turn short recordings into [editable drafts](#say-it-then-edit-it).
- **Automatic phrase audio**, replay buttons, sound-effect toggle, saved per-route progress with recovery from damaged saves, and reduced-motion support.

[![Preview of the Parley demo video](docs/video/preview.gif)](docs/video/parley-demo.mp4)

**[Try Parley live](https://parley.swastikbiswas962.workers.dev/)** · **[Watch the launch demo](https://x.com/0xSwastikBiswas/status/2136523328634655222)**

Watch the [demo video](docs/video/parley-demo.mp4) (50 seconds, with sound), or the earlier [day 1 walkthrough](docs/video/parley-day-1.mp4) (57 seconds).

[Quick start](#quick-start) · [How it works](#how-it-works) · [AI language coach](#ai-language-coach) · [Built with Sarvam](#built-with-sarvam) · [Tests](#tests) · [Hackathon status](#hackathon-status)

## Quick start

You need [Node.js 24](https://nodejs.org/) and [Git](https://git-scm.com/). Parley needs no learner account. You can browse routes, play prerecorded phrase audio, and read city guides and recipes without an API key. Set a [server-side Sarvam key](#api-key) to complete spoken exercises and use Street Challenge, Coach, ticket roleplay, and Sarvam-powered name greetings.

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

Choose up to three languages you already know. Route suggestions combine the lists for all your choices, leave out languages you already know, and keep the original Kannada routes for Bengali and Hindi speakers alongside them. The suggestions follow the languages each group most commonly reported knowing in Census C-17, limited to the ten languages Parley supports.

Onboarding runs in English. After setup, the interface can be used in English, Hindi, or any of the ten home languages. The app language chooser offers Hindi, your current route's home language, and English (Hindi and English when that home language is Hindi). Open **Change route** and tap the language icon at the top right. Interface settings return you to the tab you were using. Use **Change route** to pick a different course, or back out to keep your saved language choices.

## How it works

### Start with your first phrase

1. Choose up to three languages you already know. The next step asks which language you want to learn and suggests one for each city, with its own landmark illustration. Onboarding uses English.
2. Hear “Good morning” in the language you're learning, match it to its meaning, and type it from memory.
3. Enter your name and tap **Say it back** to hear your greeting. Tap **Continue** to open **Learn**.

The browser saves your language choices, name, and lesson progress. Reloading partway through onboarding resumes at the saved step. When Sarvam is configured, the greeting sends your name and interface language to the server for speech synthesis. If the request fails or no key is configured, Parley uses browser speech synthesis where available.

### Learn from what you know

A Bengali speaker and a Hindi speaker see different explanations of the same Kannada phrase. Each eight-step lesson introduces the phrase, connects it to a language you know, and asks you to match its meaning, assemble it from pieces, type it once, and recall it aloud.

The final step, **What did you hear?**, plays a prerecorded phrase and shows up to three choices in the target script with romanization. Tap **Listen** to replay the clip, even when automatic playback is muted. A wrong choice lets you try again. Pick the matching phrase to finish the lesson and earn its ticket.

Use **I can't hear** to skip the listening round or **I can't speak** to skip a spoken prompt in a lesson, checkpoint, or solo ride. The skip stops any playback or recording for that step and gives no first-try credit.

Typed answers that are close but misspelled get a spelling hint. Spoken answers are recorded in the browser and checked with Sarvam Saaras speech-to-text. Leaving an exercise cancels the pending check in the app. If a spoken answer misses in a lesson, checkpoint, or solo ride, Prism compares the recognized text with the intended meaning. A confident result adds a retry hint. The existing answer check still determines whether you advance. Phrases you miss come back in later lessons.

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

![Choosing up to three languages you know, choosing a language to learn for each city, and a Tamil lesson with playback](docs/screenshots/overview.png)

### Take the ride

Getting around ends in a practice auto or taxi. The driver answers what you say, and asking for less brings the fictional fare down. The second ride goes somewhere new; you type the first line and say the remaining lines without hints.

![Bargaining the practice fare from ₹250 to ₹210](docs/screenshots/ride.png)

### Keep your tickets

Every lesson earns a phrase ticket. In **My phrases**, the grid shows only the earned phrases. Open a ticket to hear it again and see its meaning and the date you earned it.

Tap **Start practice** for a 50/50 chance of either mode:

- **Quick quiz** revisits up to four randomly chosen earned phrases.
- **One more situation** uses an earned phrase in a short scene, such as haggling with a seller. Reply once by typing and once by speaking, within two minutes. Gemma 4 on Token Factory generates the scene, and Prism moves the **Convince meter** based on how well each reply advances your goal. If the scene fails to load, the quiz opens instead.

Progress is saved in your browser, separately for each route and chapter. Mute from the speaker button in the top bar to stop playback and clear queued audio. Parley remembers your mute preference. Animations respect your device's reduced-motion setting.

### Explore the city and take a street challenge

Open **Chapters → Explore the City** and pick a chai stall, local market, railway station, or restaurant. Expand **Phrases to try** to see and hear two phrases before starting **Street Challenge**. Speak or type your own replies. The character adapts to each turn, and the feedback focuses on wording and whether your reply moves you closer to the goal. Finishing successfully earns a street ticket.

### Keep a Parley Passport

Open **My phrases → Parley Passport** to see your completed chapter stamps, street tickets, and achievements. The daily challenge rotates among the four destinations. Complete it to count that day toward your streak, then use **Download passport card** to save a shareable PNG. The passport is saved in the current browser for each route.

### Discover real places and local recipes

Open **Chapters → City guide** to browse **Top sights**, **Architecture**, or **Local food**. The guide follows your selected city and covers 30 places across all 10 cities. Each place has cultural context, a source, and a **Map and reviews** link to Google Maps. For optional in-app ratings, set the server-only `GOOGLE_PLACES_API_KEY` with Places API (New) enabled. Rating lookups are billable, so set an appropriate quota before enabling them.

Choose **Local food → View recipe** for the current city's signature dish. Each card has an original illustration, servings, estimated time, measured ingredients, and numbered steps. Cultural notes and recipes are currently in English, with localized controls.

### Listen to a conversation

Open **Getting around** on a Hindi or Kannada route and choose **Listen to a conversation**. Hear a passenger and driver work out a short auto ride, then answer one question. You can read the target-language transcript or close the activity at any time. When the first test is next, the activity also offers a shortcut to it after the answer.

The two clips are local exports from one Sarvam Content Studio dubbing job. Playback makes no API calls. To regenerate them, install FFmpeg and run `node --env-file-if-exists=.env.local scripts/dub-conversation.mjs --live`. This starts a paid dubbing job. To download exports again, pass `--resume <job-id>` instead.

### Voice agents

After completing the guided ride in **Getting around** on a Hindi route, open **Practice a voice ride** for a one-minute conversation with an auto driver. Say your destination, ask about the fare, and agree on the ride. You can replay the driver's lines or read the text as you go.

This practice uses the app's Saaras speech recognition, Sarvam 105B dialogue, and Bulbul playback. Set `SARVAM_API_KEY` and allow microphone access. Closing the practice ends playback and recording.

### Cowork course review

Course editors can export a review packet with the phrases, romanizations, meanings, and local audio inventory for a route and chapter. The default is Bengali-to-Hindi **Getting around**.

```sh
npm run review:course -- --out .taste-skill/getting-around.json
```

Sign in to [Indus](https://indus.sarvam.ai/), open **Cowork**, and create a private agent named **Parley Course Reviewer** with these [agent instructions](docs/cowork-review-agent.md). Attach the exported JSON and ask for a review. You can also attach the packet and paste the instructions into an ordinary Cowork chat.

For repeat runs from the terminal, open the saved agent in Cowork’s editor and copy the ID after `/indus/agents/build/` in the address bar. The configured `SARVAM_API_KEY` needs access to that agent. The runner uses a Cowork chat session and saves the agent’s review as a Markdown file.

```sh
npm run review:course -- --agent YOUR_COWORK_AGENT_ID --out .taste-skill/getting-around-review.md
```

Use `--home`, `--target`, and `--chapter` for a different route or chapter. The export runs locally. Passing `--agent` sends only the public course packet and review instructions to Sarvam. An editor verifies the report before changing the course. A live review of Bengali-to-Hindi **Getting around** covered 17 entries, found no missing or invalid WAV files, and flagged five low-priority language suggestions for human review.

### Meet the mascots

- **Pom**, the cheerful auto named after a horn, welcomes you to Parley and leads speaking practice.
- **Khitkhit**, the grumpy yellow Kolkata taxi, helps you connect languages and type phrases. A correct answer earns a rare grin.
- **Tuki**, the curious toto, raises an eyebrow at new words and occasionally sneaks in a wink when you get one right.
- **Dada**, the patient bus in round glasses, gives you time to put words in order and listen for details.

[See all four on the brand page](https://parley.swastikbiswas962.workers.dev/brand#mascots).

## Built with Sarvam

| Product | What it does here | Where it runs |
| --- | --- | --- |
| [Cowork](https://indus.sarvam.ai/) | Reviews course wording and recording inventories and proposes edits for an editor to verify | Maintainer workflow through `review:course` |
| [Content Studio Dubbing](https://docs.sarvam.ai/creative/api/dubbing/overview) | Dubs the same two-speaker auto conversation into Hindi and Kannada | Prerecorded clips and transcripts served locally |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Voices 458 lesson, onboarding, and ride clips, the personalized onboarding greeting, and Coach audio buttons | Phrase clips play locally. Live speech uses `/api/say` and `/api/speak` |
| [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/models/sarvam-105b) | Writes translations, short dictionary definitions, and suggested replies, and checks that requests and answers stay within scope | Live via `/api/coach` |
| [Mayura and Sarvam Translate](https://docs.sarvam.ai/api-reference/text/translate-text) | Mayura provides fallback translations, with Sarvam Translate used for Urdu. Transliteration writes Coach pronunciations in the app language script. Sarvam Translate also helped draft the committed course translations and Urdu pronunciation text | Live in Coach and offline during content preparation |
| [Document AI](https://docs.sarvam.ai/doc-ai/parse/overview) | Reads text from photos of signs, menus, tickets, notices, and handwritten notes in Coach | Live via `/api/read-photo` |
| [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) | Cleans up a short recording into an editable draft you can copy or add to Coach | Live via `/api/dictate` |
| [Token Factory](https://docs.sarvam.ai/api/token-factory/models/gemma-4-31b) | Gemma 4 creates two-turn roleplays for ticket practice | Live via `/api/situation` |
| [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) | Routes Coach requests by intent, chooses retry hints for missed spoken answers, and scores the ticket Convince meter | Live via `/api/coach`, `/api/stt/retry`, and `/api/situation` |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes spoken replies in lessons, tests, the solo ride, ticket quizzes, and roleplays | Live via `/api/stt` and through [`sarvam:transcribe`](scripts/transcribe.mjs) |

Provider requests use [`server/sarvam.ts`](server/sarvam.ts), which keeps the API key on the server.

### Phrase recordings

The 458 recordings cover lesson phrases, joke replies, ride destinations, and the ten onboarding greetings. Phrases play as they appear and again after a right answer, and the speaker button beside a phrase replays it. Playing these files uses no live text-to-speech calls. The Urdu recordings use a Hindi Bulbul voice and Hindi pronunciation text.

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

Coach replies and audio, photo reading, dictation, name greetings, spoken phrase checks, retry hints, ticket roleplays, and the `--live` recording and transcription commands use Sarvam credits. Set the key in `.env.local`, which Git ignores, or in your host's server environment. Restart the dev server after adding the key. Allow microphone access when you use a speaking exercise or dictate a draft.

```dotenv
SARVAM_API_KEY=your_key_here
```

For a hosted deployment, add `SARVAM_API_KEY` as a server-side environment variable in your host (on Vercel: **Project Settings → Environment Variables**) and redeploy. No database or other build configuration is needed. Link previews use the deployment URL on Vercel automatically; on another host, set `NEXT_PUBLIC_SITE_URL` to the public URL.

### Deploy to Cloudflare Workers

Deploy Parley as a **Cloudflare Worker** (not a Pages static site), because the Coach, speech, photo, dictation, and roleplay features need the server API routes. The repo includes the OpenNext and Wrangler configuration (`wrangler.jsonc` and `open-next.config.ts`).

For **Cloudflare Workers Builds** connected to GitHub, keep these commands:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Add `SARVAM_API_KEY` under the Worker’s **Settings → Variables and Secrets** (and `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` if you use the entry check). `wrangler.jsonc` sets `NEXT_PUBLIC_SITE_URL` to `https://parley.swastikbiswas962.workers.dev` for link previews.

To deploy from your machine instead:

```sh
npx wrangler login
npx wrangler secret put SARVAM_API_KEY
npm run build
npx wrangler deploy
```

Use `npm run preview` to test the built Worker locally in the Workers runtime.

### Entry check

The welcome screen waits for the server to confirm access before showing onboarding or a saved route. If that request fails, tap **Try again** to retry. When enabled, the free Cloudflare Turnstile check appears below the logo. Create a Turnstile widget in the Cloudflare dashboard for your deployment hostname, then set both server-side variables:

```dotenv
TURNSTILE_SITE_KEY=your_site_key
TURNSTILE_SECRET_KEY=your_secret_key
```

Once both are set, a successful check sets an HttpOnly 12-hour entry cookie, and the Sarvam-backed API routes require it. When either variable is unset, the check is skipped for local development and tests.

## AI language coach

Open **Coach** from the bottom navigation and type a phrase or question. Prism identifies which kind of help you want, and Sarvam 105B writes a short answer.

- **Translation** for a phrase such as “How much is the fare?” shows the translated text, pronunciation, and a listen button.
- **Meaning** for “What does namaskara mean?” shows a dictionary-style entry with the phrase and a short definition.
- **Suggested reply** for “How should I answer that greeting?” gives one phrase you can say, with pronunciation, a listen button, and its meaning.

Server-side checks keep replies focused on practical language learning.

Up to 12 recent messages are saved in this browser for each route and interface language. **New chat** clears that conversation. Parley sends recent messages to Sarvam when you ask for a reply.

Set `SARVAM_API_KEY` on the Next.js server to enable the coach. Sarvam 105B writes the replies and checks their scope. Mayura is available as a translation fallback, with Sarvam Translate used for Urdu. Coach pronunciations use Sarvam transliteration, and listen buttons use Bulbul through `/api/speak`. Chat needs an internet connection and uses live Sarvam credits. The endpoint limits requests per server instance. Use a deployment-level rate limit or provider budget for public hosting.

### Read a photo

In **Coach**, choose **Read a photo** and select a JPG or PNG up to 4 MB. Tap **Read text** to send it to Sarvam Document AI. Use **Ask Coach** on any extracted line to draft a question about it. Review the draft before sending. The photo and scan results stay out of local chat history. A question you send is saved like any other Coach message.

### Say it, then edit it

Tap the microphone beside **Send** in Coach. Choose the spoken language or use automatic detection, then record up to 25 seconds. Sarvam Dictate turns the recording into editable text. Use **Copy draft** for a message you want to paste elsewhere, or **Use in chat** to add it to your current unsent message. Parley saves the text in chat history only after you send it.

## Project structure

| Path | Contents |
| --- | --- |
| `app/` | Screens, illustrations, animation, and sound playback |
| `lib/` | Course state, answer checking, review, and fare rules |
| `content/` | Phrases, courses, routes, translations, city guide entries, and recipes |
| `server/`, `scripts/` | Sarvam client and the recording and transcription commands |
| `brand/` | Colours, type, and motion values |
| `public/` | Phrase recordings (458 WAV files), sound effects, and recipe illustrations |

Parley uses Next.js, React, and TypeScript. The brand sheet is at [/brand](http://localhost:3000/brand) in the running app. [DESIGN.md](DESIGN.md) explains the design rules and how the screens could move to React Native.

## Tests

```sh
npm test                          # content, route suggestions, recordings, fare rules, mocked Sarvam calls
npm run build
npx playwright install chromium
npx playwright test               # routes and lessons in a real browser
```

The browser tests run against the production build, so build first. Set `PW_BROWSER` to use a Chromium that is already installed. [GitHub Actions](https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml) runs the same checks on every push to `main`. Tests cover onboarding, routes and lessons, Coach tools, Street Challenge, passport progress and PNG export, City Guide filters and the rating fallback, and illustrated recipes. Provider calls are mocked in the tests.

## Hackathon status

Built for **Learn a New Skill** (Resolution 04) at the Sarvam Year-End Hackathon. The leaderboard contributes 10% of final scoring, and the judges' submission review contributes 90%. See the [official points rules](https://www.sarvam.ai/year-end-hackathon#points) and [hackathon FAQ](https://www.sarvam.ai/year-end-hackathon/faq).

The estimated leaderboard subtotal for **Dec 26, 2026** is **140 points**, pending organiser review. This includes the Building stage, ten integrated products, two days with commits, ten languages, and the demo plus README. Live-link, social, feedback, and judge points are excluded from the estimate.

| Points area | How it scores | Where Parley stands |
| --- | --- | --- |
| Project stage | Started **10** · Building **30** · Shipped **50** | **30 estimated** for Building. The demo shows the core experience. Shipped requires final submission. |
| Sarvam products | **10** each for the first 3 products, then **5** each | **65 estimated** from 10 [integrated products](#built-with-sarvam). The calculation is 3 × 10 + 7 × 5. |
| Build streak | **5** per commit day, plus **15** for all 5 days | **10 estimated** from public commits on Dec 25 and 26 (IST). Five days would earn 40. |
| Indian languages | **2** per language that works, up to 10 languages | **10 languages (20 max)**: Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu, and Urdu all work as home and target languages. |
| Live link | **10** once | [Parley is live](https://parley.swastikbiswas962.workers.dev/). Any points for the link are pending organiser review. |
| Demo video + README | **10** for a demo video and **5** for setup instructions | **15 estimated** for the [demo video](docs/video/parley-demo.mp4) and the [Quick start](#quick-start) and [API key](#api-key) steps. The video covers all ten languages and reading a sign with Coach. It does not show ticket roleplay. |
| Project score | **0–50** from judges, up to 10 each on five questions | Evidence below; final score comes from review. |
| Social posts | **4** each, up to **5** per day, resetting at midnight IST | Approved posts count after submission. [Add a tagged post](https://www.sarvam.ai/year-end-hackathon#update). |
| Product feedback | **10** once | [Submit Sarvam product feedback](https://tally.so/r/EqK2bo) with the registered email when ready. |

**Judge review focus**

- **Does it work?** Onboarding, lessons, voice checks, rides, tickets, and Coach work end to end with saved progress.
- **Sarvam depth:** Ten products support course review, dubbed conversations, audio playback, spoken exercises, translation, tutoring, photo reading, dictation, and roleplay generation and scoring.
- **Usefulness:** It teaches everyday phrases for a new Indian city using the learner's own language.
- **Originality:** Route suggestions come from Census C-17 bilingualism, and explanations adapt to the learner's home language.
- **Polish:** Mobile-first interface with a distinct landmark for each destination, 458 offline recordings, reduced-motion support, saved-progress recovery, setup steps, tests, and a demo video.

**Next**

- Get fluent-speaker review for new phrases, machine-drafted translations, and explanations.
- Send the final submission once the submission form is shared.

The [original plan](docs/PLAN.md) records the first idea and early phrase sources. Some of it has changed since.
