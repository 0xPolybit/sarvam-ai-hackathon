<p align="center">
  <img src="app/icon.svg" width="80" height="80" alt="Parley logo">
</p>

<h1 align="center">Parley</h1>

<p align="center"><strong>Move to a new Indian city. Learn to live like a local.</strong></p>

<p align="center">
  <a href="https://www.sarvam.ai/year-end-hackathon#update"><img alt="Sarvam Year-End Hackathon" src="https://img.shields.io/badge/Sarvam-Year--End%20Hackathon-075944"></a>
  <img alt="Track: Learn a New Skill" src="https://img.shields.io/badge/Track-Learn%20a%20New%20Skill-ffcb39">
  <a href="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Indian languages: 10" src="https://img.shields.io/badge/Indian%20languages-10-0a7a5a">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-417e38">
  <img alt="Next.js and TypeScript" src="https://img.shields.io/badge/Next.js-TypeScript-20211f">
</p>

Parley helps Indians practise real conversations in a new city's language, using a language they already understand. Learn a line, say it to a character who answers back, and get a better way to say it before you need it on the street.

**[Try Parley live](https://parley.swastikbiswas962.workers.dev/)** · **[Watch the 100-second demo](https://www.youtube.com/watch?v=uAYkxR81w0Q)** · [Run it locally](#run-it-locally)

[![Preview of the Parley demo video](docs/video/preview.gif)](https://www.youtube.com/watch?v=uAYkxR81w0Q)

Every app screen in the film is a recording made on 28 December 2026. The driver’s replies and the menu lesson came from live Sarvam calls, with waiting time cut. The fare conversation is the best of several takes. Bulbul speaks the narration, the learner and the driver. The driver in the film opens at ₹20. He has since been told to open at ₹250, which matches the course.

[Watch the 20-second Quick phrases walkthrough](docs/video/quick-phrases.mp4). It shows a Hindi speaker finding a Kannada fare request and uncovering what each word means.

## Try Parley in 60 seconds

**Need a line right away?** Pick Hindi, then Kannada for Bengaluru. From the first sample screen, open Quick phrases, search for *Swalpa*, choose the fare request and tap **Show the phrase**. Hand the screen to someone or play the audio. No sign-in or microphone is required.

**Need to say no?** Open **Quick phrases → Saying no** for four direct responses, from declining an offer to telling someone to leave you alone. The text comes from the course files. Download this group in advance for offline use. Generated audio requires a connection.

## Explore a longer session

1. [Open Parley](https://parley.swastikbiswas962.workers.dev/). It needs no account. Tap the language icon if you'd rather not use English.
2. Pick a language you know, such as Hindi, then **Kannada for Bengaluru**. Build your first phrase, a polite request for a lower fare, by tapping its words.
3. On **Learn**, open **Your first day in Bengaluru** and start talking. Ask the way to the auto stand by voice or by typing.
4. Open **Learn → Read a photo → Menu → Read text → Practise this** to turn a menu into a conversation.
5. Open **Chapters → Family relations**. See how the new word fits a sentence, hear the introduction, then fill the gap from memory.
6. In **Local sayings**, build a phrase in response to a local speaker. Later, listen to the same cue and recall the lesson phrase. Open **Hint** for its meaning. The 27 situations across Getting around, Local sayings and Customs use written prompts in each of the ten target languages. New prompts use online speech synthesis on demand and remain readable without audio.
7. In **Quick phrases → Daily review**, reveal an answer and return to the list. **Try again** gives you a short session with just the missed items.

During first-day, street, or photo practice, your answer appears while Parley checks it. If the request fails, the answer returns to the input so you can edit or resend it. Check **Edit before sending** to correct a transcript, or use the answer field to type. After a successful mission you can play individual turns again. Playing an unrecorded line sends its text for speech synthesis.

## When you need a phrase right now

Open **Quick phrases** from Learn or My phrases. Search for *Swalpa* or *Please lower it a little*. Tap the star to keep a favourite. Tap the phrase to show it in large type, hear the recording or practise with a character. On desktop, press `/` to focus search. If you need a new line, type your request and choose **Ask Coach**. Only this explicit action sends the search to Coach.

Tap **Save phrase** on a new translation to add it to revision. **Saved for revision** confirms the save on the same phrase card, where you can still listen or practise.

- **Follow the words.** On browsers supporting CSS custom highlights, the current word lights up in the original script and its pronunciation during phrase playback. The app estimates boundaries from quiet intervals and word length for recorded clips, and from word length for generated speech. Timing follows the audio clock, including slow playback and repeats. Listening quizzes keep their answers hidden.
- **Compare speech.** The microphone on the large phrase card records a local take for playback. Leaving that card releases it. Graded speaking exercises send audio to Sarvam. Slow playback and three-repeat preferences for course recordings are in My phrases.
- **Pack for a trip.** Filter by topic or favourites and choose **Download offline**. Open the downloaded HTML file in a browser. It includes text and available course recordings. Generated lines without recorded clips are text only. The live app and AI still need a connection.
- **Choose a goal.** Open First Day → Choose a mission. Pick a reason for travelling to change the order, or jump directly to an individual scene. Guided mode shows the meaning. Independent mode hides it until requested. Street level asks the character for a more challenging follow-up on the next turn.
- **Make a photo lesson.** Crop your own upload before sending it. Correct the extracted text, select relevant lines and tap **Save lesson** to keep the generated lesson in this browser. The button changes to **Lesson saved**. Reopen Read a photo to practise the saved lesson again or delete it. The revision list keeps its own copy of suggested phrases.
- **Review.** Quick phrases → Daily review prioritises due items and favourites. Choose a 5, 10 or 15 minute target, estimated at one phrase per minute. Correct recall schedules the phrase in 1, 3, 7, 14 and then 30 days. A missed or revealed answer becomes eligible again after a minute.
- **Check your recall.** Skill check compares first and latest completed attempts on the same five ride prompts. Revealing the answer counts as a miss. This is a practice score, not a measure of fluency.
- **Move progress.** In My phrases → Parley Passport, export a JSON file and import it on the same language route. Import replaces matching chapter, first-day, favourites, review and session-length records. The file excludes conversation transcripts, saved photos, street tickets and weekly activity. Keep it private because it contains learning history.

![The first-day map, a wording suggestion during fare bargaining, a lesson made from a menu, and the finished day](docs/screenshots/first-day.png)

## The problem

If you move from Patna to Bengaluru, you need Kannada at the railway station on your first day. Most courses explain it through English and begin far from the conversations you're about to have. You may know the word for “price” and still freeze when a driver says ₹250.

## A learner's first day

A Hindi speaker arrives in Bengaluru:

1. **Learn.** Parley shows that *swalpa kammi maadi* follows the same word order as *थोड़ा कम कीजिए*.
2. **Speak.** The driver asks for ₹250. The learner says *kammi maadi*, which sounds like an order.
3. **Improve.** Parley suggests adding *swalpa*, “a little”, and keeps that line for later.
4. **Try again.** The learner uses the better line and settles the fare.
5. **Use the real world.** The learner photographs a café menu, learns three lines from it, and orders a coffee.
6. **Remember.** The suggested lines come back in **My phrases**, to say from memory.

## What makes it different

- **It starts from an Indian language you know.** Explanations, buttons, and meanings come in ten Indian languages, and 42 suggested routes follow Census C-17 bilingualism data.
- **The conversation can go wrong.** A separate decision model checks the goal, so a friendly character can't wave through a wrong answer. Parley also checks which language you spoke, so an answer in Hindi or English doesn't pass as Kannada.
- **Your surroundings become the lesson.** A menu, sign, or bus board turns into phrases and a conversation in that place.
- **Mistakes come back.** Better wordings return until you can say them without looking.
- **It still works when live AI doesn't.** Lessons use 458 saved recordings, and each first-day moment has a recorded fallback.

## How Sarvam powers it

One spoken reply in **Settle the fare** passes through four models:

| Step | Model | In | Out |
| --- | --- | --- | --- |
| 1. Hear | Saaras | The learner's recording | The spoken language and `ಕಮ್ಮಿ ಮಾಡಿ` |
| 2. Check the language | Parley's own code | Transcript, detected language and target script | Kannada, not a repeat of the driver |
| 3. Judge | Prism | Goal, “Get a lower price and agree on it”, and the turns so far | `met`, `partial`, or `missed`, with a confidence. Only `met` at 65% or more passes |
| 4. Reply | Sarvam 105B | The character's role, the turns and Prism's verdict, which it must follow | The driver's next line, its meaning, and one tip |
| 5. Suggest | Sarvam 105B, at the same time | What the learner just said | A better line: `ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ` |
| 6. Check the speaker | Prism | The driver's line | Whether a driver would say it. A line that belongs to the learner is written once more |
| 7. Speak | Bulbul | The driver's line | Audio |

This example shows the shape of the data. Live wording varies. The server rejects replies that are missing a field or have the wrong form, and the learner can retry or use the recorded phrases. See [`server/street.ts`](server/street.ts) for the exact prompts.

**Why the language is checked first.** Told to expect Kannada, Saaras can write spoken Hindi as its Kannada translation, which would count as a correct answer. Parley detects the language first. If it isn't clearly the one you're learning, Parley asks for a second transcript in that language and compares how the two sound. An accented attempt sounds alike and is kept. A translation doesn't, so Parley uses what was really said. See [`server/hear.ts`](server/hear.ts).

**Why pronunciations use rules.** Models misread words, such as “Bus nilaye?” for ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ? [`lib/pronounce.ts`](lib/pronounce.ts) spells nine of the ten languages directly from their script, giving “Bas nildaana ellide?”. A test compares its spellings with the course romanizations in each language.

For photos, **Document AI** reads the text, **Sarvam 105B** turns it into a lesson, and the same loop runs the conversation. See [`server/photoLesson.ts`](server/photoLesson.ts).

All the Sarvam products Parley uses:

| Product | What it does here | Where it runs |
| --- | --- | --- |
| [Cowork](https://indus.sarvam.ai/) | Reviews course wording and recording inventories and proposes edits for an editor to verify | Maintainer workflow through `review:course` |
| [Content Studio Dubbing](https://docs.sarvam.ai/creative/api/dubbing/overview) | Dubs the same two-speaker auto conversation into Hindi and Kannada | Prerecorded clips and transcripts served locally |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Voices 458 lesson, onboarding, and ride clips, the personalized onboarding greeting, and Coach audio buttons | Phrase clips play locally. Live speech uses `/api/say` and `/api/speak` |
| [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/models/sarvam-105b) | Plays the character in Street Challenge, the first day, and photo conversations, suggests better lines, turns photo text into a lesson, writes Coach answers, and copies Urdu into Devanagari for its pronunciation | Live via `/api/situation`, `/api/photo-lesson`, `/api/voice-ride`, and `/api/coach` |
| [Mayura and Sarvam Translate](https://docs.sarvam.ai/api-reference/text/translate-text) | Mayura provides fallback translations, with Sarvam Translate used for Urdu. Sarvam Translate also helped draft the committed course translations and Urdu pronunciation text | Live in Coach and offline during content preparation |
| [Document AI](https://docs.sarvam.ai/doc-ai/parse/overview) | Reads text from photos of signs, menus, tickets, notices, and handwritten notes for lessons and Coach | Live via `/api/read-photo` |
| [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) | Cleans up a short recording into an editable draft you can copy or add to Coach | Live via `/api/dictate` |
| [Token Factory](https://docs.sarvam.ai/api/token-factory/models/gemma-4-31b) | Gemma 4 creates two-turn roleplays for ticket practice | Live via `/api/situation` |
| [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) | Decides whether a street or first-day goal was reached, checks that characters stay in their role, routes Coach requests by intent, chooses retry hints for missed spoken answers, and scores the ticket Convince meter | Live via `/api/coach`, `/api/stt/retry`, and `/api/situation` |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Detects the spoken language and transcribes spoken replies in lessons, tests, the solo ride, ticket quizzes, and roleplays | Live via `/api/stt` and through [`sarvam:transcribe`](scripts/transcribe.mjs) |

Provider requests use [`server/sarvam.ts`](server/sarvam.ts), which keeps the API key on the server.

## User testing

Four people close to the developer have [tried Parley informally](app/credits/page.tsx). **No one has completed the structured first-day session yet**, so this README makes no claims about learning results. The [session script and results sheet](docs/user-testing.md) are ready. They measure whether people understand the purpose unaided, how long setup takes, and which phrases they can say before and after. Findings and the changes they lead to will be recorded there.

## Run it locally

You need [Node.js 24](https://nodejs.org/) and [Git](https://git-scm.com/).

```sh
git clone https://github.com/0xPolybit/sarvam-ai-hackathon.git
cd sarvam-ai-hackathon
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without an API key you can use lessons, recordings, first-day phrase checks, city guides, and recipes. Set a [server-side Sarvam key](#api-key) for speech checks, conversations, photo reading, and Coach.

## Architecture

```mermaid
flowchart LR
  B["Browser: lessons, recordings, saved progress"] -->|voice, text, photo| W["Next.js on Cloudflare Workers"]
  W --> E["Entry check and request limits"]
  E --> S["Sarvam APIs"]
  S --> V["Reply validation"]
  V --> B
```

The browser never sees the API key. Guests keep progress in browser storage. Google accounts use Better Auth, Drizzle and Cloudflare D1.

| Path | Contents |
| --- | --- |
| `app/` | Screens, illustrations, animation, and sound playback |
| `lib/` | Course state, answer checking, pronunciation, review, and fare rules |
| `content/` | Phrases, courses, routes, translations, city guide entries, and recipes |
| `server/` | Sarvam client, language detection, conversation and photo-lesson prompts, and reply checks |
| `scripts/` | Recording, transcription, and course review commands |
| `tests/` | Node tests (`.mjs`) and browser tests (`.spec.ts`) |
| `brand/` | Colours, type, and motion values |
| `public/` | Phrase recordings (458 WAV files), sound effects, and recipe illustrations |

Parley uses Next.js, React, and TypeScript. The brand sheet is at [/brand](http://localhost:3000/brand) in the running app. [DESIGN.md](DESIGN.md) explains the design rules and how the screens could move to React Native.

## Testing and reliability

```sh
npm test                          # content, routes, recordings, reply checks, mocked Sarvam calls
npm run build
npx playwright install chromium
npx playwright test               # the production build in a real browser
```

Set `PW_BROWSER` to use a Chromium that is already installed. [GitHub Actions](https://github.com/0xPolybit/sarvam-ai-hackathon/actions/workflows/ci.yml) runs all of this on every push to `main`.

| Checked automatically | How |
| --- | --- |
| Every one of the 42 suggested routes opens its lesson and first day without a script error or sideways scrolling | [`tests/everyRoute.spec.ts`](tests/everyRoute.spec.ts) |
| Tab changes keep their animation, tab labels stay on one line in all 11 app languages at 320px, and unknown addresses lead back to the app | [`tests/polish.spec.ts`](tests/polish.spec.ts) |
| An English, repeated, or off-goal reply can't finish a conversation | [`tests/street.mjs`](tests/street.mjs) |
| Spoken Hindi or English isn't accepted as its translation, but accents and shared words are | [`tests/hear.mjs`](tests/hear.mjs) |
| Pronunciations stay close to the course romanizations in nine languages, and Urdu copies keep the original words | [`tests/pronounce.mjs`](tests/pronounce.mjs) |
| A line spoken for the learner is rewritten, and a failed check doesn't cost a turn | [`tests/street.mjs`](tests/street.mjs) |
| A first-day moment can be finished when live conversation fails | [`tests/firstDay.spec.ts`](tests/firstDay.spec.ts) |
| A photo becomes a lesson only when every part is usable, and failures can be retried | [`tests/photoLesson.mjs`](tests/photoLesson.mjs), [`tests/photo.spec.ts`](tests/photo.spec.ts) |
| Suggested lines are saved and cleared only by a right answer | [`tests/revisit.spec.ts`](tests/revisit.spec.ts) |
| Every phrase has a recording, and every interface string exists in every language | [`tests/audio.mjs`](tests/audio.mjs), [`tests/routes.mjs`](tests/routes.mjs) |

Sarvam responses are mocked in these tests. They check what Parley does with a reply, not how good a live reply is.

### Live checks on 28 December 2026

These are individual checks with real Sarvam replies and Bulbul-generated speech, after fixes made the same day. They are not learner results.

| Check | Result |
| --- | --- |
| Porter, café, breakfast stall and driver scenes | Each character spoke only their own part |
| Driver's opening fare | ₹250 |
| Blunt Kannada request, *kammi maadi* | The driver came down to ₹200, and Parley suggested a politer line |
| Spoken Hindi and English on a Kannada route | Returned as Hindi and English, so neither passes |
| Two spoken Kannada phrases | Transcribed correctly |
| Five Urdu phrases | Pronounced with their original words |
| Example Kannada menu | Read by Document AI and turned into a lesson |

Two problems remain from these checks. Coach refused one ordinary Urdu question and answered it on the other tries. The driver sometimes lowers the fare in bigger steps than he is told to.

## Usability checks

[The test guide](docs/usability.md) covers guest access, microphone refusal, language switching and on-device practice. Automated checks cover interaction and content structure. Native speakers still need to check the register of the refusal phrases and family introductions.

## Limitations

- **Languages.** Many interface strings and some course explanations were drafted by machine. The [language review sheet](docs/language-review.md) tracks which languages a fluent speaker has checked. City notes and recipes are in English.
- **Live replies.** A conversation can still contain an unnatural line. Treat it as practice, not as an authority on the language.
- **Speech.** Recognition depends on the microphone, background noise, and accent. The language check has not been tested with real voices yet, and a strong accent could be mistaken for another language. It treats spoken Hindi as an attempt at Urdu, and catches English only in phrases made of common words. Typing works for every conversation.
- **Pronunciations** of English loanwords follow the local spelling, such as “steshan” for “station”. Urdu script leaves out vowels, so its pronunciations in character lines and photo phrases still come from a model. Coach shows none if its Urdu copy changes a word.
- **Urdu recordings** use a Hindi Bulbul voice with Hindi pronunciation text.
- **Progress** syncs for signed-in learners. Guest progress stays on the device unless you include it at sign-in or transfer a file. Refresh to load another device’s changes.
- **Example photos** are drawn by the app. If Document AI can't read one, Parley says so and uses its saved text.

## Feature guide

### Start with your first phrase

1. Choose up to three languages you already know. The next step asks which language you want to learn and suggests one for each city, with its own landmark illustration.
2. Hear “Please lower it a little” in the language you're learning, match it to its meaning, and tap its words into order. A wrong tap names the next word.
3. Enter your name and tap **Say it back** to hear your greeting. Tap **Continue** to open **Learn**.

The browser saves your language choices, name, and lesson progress. Reloading partway through onboarding resumes at the saved step. When Sarvam is configured, the greeting sends your name and interface language to the server for speech synthesis. If the request fails or no key is configured, Parley uses browser speech synthesis where available.

### Learn from what you know

A Bengali speaker and a Hindi speaker see different explanations of the same Kannada phrase. Each eight-step lesson introduces the phrase, connects it to a language you know, and asks you to match its meaning, assemble it from pieces, type it once, and recall it aloud.

The final step, **What did you hear?**, plays a prerecorded phrase and shows up to three choices in the target script with romanization. Tap **Listen** to replay the clip, even when automatic playback is muted. A wrong choice lets you try again. Pick the matching phrase to finish the lesson and earn its ticket.

Use **I can't hear** to skip the listening round or **I can't speak** to skip a spoken prompt in a lesson, checkpoint, or solo ride. The skip stops any playback or recording for that step and gives no first-try credit.

Typed answers that are close but misspelled get a spelling hint. Spoken answers are recorded in the browser and checked with Sarvam Saaras speech-to-text. Saaras first [detects the spoken language](#how-sarvam-powers-it), so an answer clearly spoken in another course language or in common English is not accepted as its translation. Leaving an exercise cancels the pending check in the app. If a spoken answer misses in a lesson, checkpoint, or solo ride, Prism compares the recognized text with the intended meaning. A confident result adds a retry hint. The existing answer check still determines whether you advance. Phrases you miss come back in later lessons.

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

### Live your first day

Open **Your first day in Bengaluru** on **Learn**. Five moments follow each other: ask the way at the railway station, find an auto, settle the fare, order breakfast, and reach your room. Each one starts with recorded phrases from the course and, where one fits, a sourced local tip. Then you talk to a character with a set role, such as a railway porter, auto driver, or landlord, who remembers your last line from the moment before. The driver is told to open at ₹250 and not go below ₹170.

If live conversation is unavailable, choose **Practise the phrases instead** to finish the moment with saved recordings. Those moments aren't counted as finished conversations. Finishing all five adds an achievement to the passport.

### Turn a photo into practice

Open **Chapters → Learn from what you see → Read a photo**. Use your own photo or an example menu, station sign, or bus board in the script you're learning. Tap **Read text**, then **Practise this**. Parley explains the useful lines, gives you three phrases to say, and starts a conversation set in that place.

### Say it better next time

When Parley suggests a better line, or a photo gives you new phrases, they go to **My phrases → Phrases to revisit**. Tap **Say from memory** and speak or type the phrase from its meaning alone. A right answer clears it from the list.

### Keep your tickets

Every lesson earns a phrase ticket. In **My phrases**, the grid shows only the earned phrases. Open a ticket to hear it again and see its meaning and the date you earned it.

Tap **Start practice** for a 50/50 chance of either mode:

- **Quick quiz** revisits up to four randomly chosen earned phrases.
- **One more situation** uses an earned phrase in a short scene, such as haggling with a seller. Reply once by typing and once by speaking, within two minutes. Gemma 4 on Token Factory generates the scene. Your reply appears immediately, and the **Convince meter** updates when Prism grades it. If the scene fails to load, the quiz opens instead.

Progress is saved in your browser, separately for each route and chapter. Mute from the speaker button in the top bar to stop playback and clear queued audio. Parley remembers your mute preference. Animations respect your device's reduced-motion setting.

### Explore the city and take a street challenge

Open **Chapters → Explore the City** and pick a chai stall, local market, railway station, or restaurant. Expand **Phrases to try** to see and hear two phrases before starting **Street Challenge**. Speak or type your own replies. The character adapts to each turn. If you answer in the wrong language or repeat the same line, Parley says so. Otherwise it can give a wording tip, and a better line to try when yours could be more polite or natural. Finishing successfully earns a street ticket.

### Keep a Parley Passport

Open **My phrases → Parley Passport** to see your completed chapter stamps, street tickets, and achievements. The daily challenge rotates among the four destinations. Complete it to count that day toward your streak, then use **Download passport card** to save a shareable PNG. The passport is saved in the current browser for each route.

### Discover real places and local recipes

Open **Chapters → City guide** to browse **Top sights**, **Architecture**, or **Local food**. The guide follows your selected city and covers 30 places across all 10 cities. Each place has cultural context, a source, and a **Map and reviews** link to Google Maps.

When in-app ratings are enabled, tap **Show Google rating** on a place. A temporary failure offers **Try again**, and **Map and reviews** stays available. To enable ratings, set the server-only `GOOGLE_PLACES_API_KEY` with Places API (New) enabled. Rating lookups are billable, so set an appropriate quota before enabling them.

Choose **Local food → View recipe** for the current city's signature dish. Each card has an original illustration, servings, estimated time, measured ingredients, and numbered steps. Cultural notes and recipes are currently in English, with localized controls.

### Listen to a conversation

Open **Getting around** on a Hindi or Kannada route and choose **Listen to a conversation**. Hear a passenger and driver work out a short auto ride, then answer one question. You can read the target-language transcript or close the activity at any time. When the first test is next, the activity also offers a shortcut to it after the answer.

The two clips are local exports from one Sarvam Content Studio dubbing job. Playback makes no API calls. To regenerate them, install FFmpeg and run `node --env-file-if-exists=.env.local scripts/dub-conversation.mjs --live`. This starts a paid dubbing job. To download exports again, pass `--resume <job-id>` instead.

### Voice agents

After completing the guided ride in **Getting around** on a Hindi route, open **Practice a voice ride** for a one-minute conversation with an auto driver. Say your destination, ask about the fare, and agree on the ride. You can replay the driver's lines or read the text as you go.

This practice uses the app's Saaras speech recognition, Sarvam 105B dialogue, and Bulbul playback. Set `SARVAM_API_KEY` and allow microphone access. Closing the practice ends playback and recording.

### Meet the mascots

- **Pom**, the cheerful auto named after a horn, welcomes you to Parley and leads speaking practice.
- **Khitkhit**, the grumpy yellow Kolkata taxi, helps you connect languages and type phrases. A correct answer earns a rare grin.
- **Tuki**, the curious toto, raises an eyebrow at new words and occasionally sneaks in a wink when you get one right.
- **Dada**, the patient bus in round glasses, gives you time to put words in order and listen for details.

[See all four on the brand page](https://parley.swastikbiswas962.workers.dev/brand#mascots).

### Ask the Coach

Open **Coach** from the bottom navigation and type a phrase or question. Prism identifies which kind of help you want, and Sarvam 105B writes a short answer.

- **Translation** for a phrase such as “How much is the fare?” shows the translated text, pronunciation, and a listen button.
- **Meaning** for “What does namaskara mean?” shows a dictionary-style entry with the phrase and a short definition.
- **Suggested reply** for “How should I answer that greeting?” gives one phrase you can say, with pronunciation, a listen button, and its meaning.

Server-side checks keep replies focused on practical language learning.

Up to 12 recent messages are saved in this browser for each route and interface language. **New chat** clears that conversation. Parley sends recent messages to Sarvam when you ask for a reply.

Set `SARVAM_API_KEY` on the Next.js server to enable the coach. Sarvam 105B writes the replies and checks their scope. Mayura is available as a translation fallback, with Sarvam Translate used for Urdu. Pronunciations are [spelled by rules](#how-sarvam-powers-it) in the script of your app language, or in Latin letters for English and Urdu. For Urdu phrases, Sarvam 105B first writes the words in Devanagari, and Parley checks that the consonants match. Listen buttons use Bulbul through `/api/speak`. Chat needs an internet connection and uses live Sarvam credits. The endpoint limits requests per server instance. Use a deployment-level rate limit or provider budget for public hosting.

#### Read a photo

In **Coach**, choose **Read a photo** and select a JPG or PNG up to 4 MB, or try an example. Tap **Read text** to send it to Sarvam Document AI. Use **Ask Coach** on any extracted line to draft a question about it, or **Practise this** to [practise with it](#turn-a-photo-into-practice). Review the draft before sending. The photo and scan results stay out of local chat history. A question you send is saved like any other Coach message.

#### Say it, then edit it

Tap the microphone beside **Send** in Coach. Choose the spoken language or use automatic detection, then record up to 25 seconds. Sarvam Dictate turns the recording into editable text. Use **Copy draft** for a message you want to paste elsewhere, or **Use in chat** to add it to your current unsent message. Parley saves the text in chat history only after you send it.

### All suggested routes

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

Onboarding starts in English. Tap the language icon at the top right of the first screen to use English or any of the ten Indian languages from the start. After setup, the same chooser offers Hindi, your current route's home language, and English. Open **Change route** and tap the language icon at the top right. Interface settings return you to the tab you were using. Use **Change route** to pick a different course, or back out to keep your saved language choices.

## Maintaining Parley

### Phrase recordings

The 458 recordings cover lesson phrases, joke replies, ride destinations, and the ten onboarding greetings. Phrases play as they appear and again after a right answer, and the speaker button beside a phrase replays it. Playing these files uses no live text-to-speech calls. The Urdu recordings use a Hindi Bulbul voice and Hindi pronunciation text.

Files are grouped by language in `public/audio/{bn,gu,hi,kn,ml,mr,or,ta,te,ur}/`, and [`content/audio.json`](content/audio.json) maps each phrase to its file. The app-language translations live in [`content/translations.ts`](content/translations.ts), route suggestions in [`content/languages.ts`](content/languages.ts), and the newer target-language courses in [`content/targets/`](content/targets/). After adding a phrase to the course, check what is missing and then record it:

```sh
node scripts/word-timing.mjs                # regenerate word offsets after changing recordings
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

For a hosted deployment, add `SARVAM_API_KEY` as a server-side environment variable in your host (on Vercel: **Project Settings → Environment Variables**) and redeploy. Guest mode works without a database. Link previews use the deployment URL on Vercel automatically; on another host, set `NEXT_PUBLIC_SITE_URL` to the public URL.

### Deploy to Cloudflare Workers

Deploy Parley as a **Cloudflare Worker** (not a Pages static site), because the Coach, speech, photo, dictation, and roleplay features need the server API routes. The repo includes the OpenNext and Wrangler configuration (`wrangler.jsonc` and `open-next.config.ts`).

For **Cloudflare Workers Builds** connected to GitHub, keep these commands:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Add `SARVAM_API_KEY` under the Worker’s **Settings → Variables and Secrets** (and `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` if you use the entry check). `wrangler.jsonc` sets `NEXT_PUBLIC_SITE_URL` to `https://parley.swastikbiswas962.workers.dev` for link previews.

### Optional Google accounts

After entering a name, choose Google to sync progress or continue as a guest. Profile also offers sign-in, sign-out, a download of the synced account data and account deletion. Deletion requires a recent session. Read the [privacy notice](app/privacy/page.tsx) before enabling accounts.

1. Bind a D1 database as `DB` in `wrangler.jsonc`. For a separate deployment, replace the existing database ID and site URL with your own. Apply the schema with `npx wrangler d1 migrations apply DB --remote`.
2. Create a Google OAuth web client. Register the exact production origin followed by `/api/auth/callback/google` as the redirect URI. Check the Google Auth Platform audience and publishing status before inviting external learners.
3. Store `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and a strong, randomly generated `BETTER_AUTH_SECRET` as Worker secrets. Keep the last value stable across deployments. Without these credentials, Parley continues in guest mode.

Signed-in progress saves after changes and retries after connection failures while the app stays open. Completed lessons, ticket punches and first-day missions merge. Phrase review schedules use the most recent attempt. Newer settings and favourites win. Local comparison recordings, photos, saved photo lessons, private chats and correction transcripts stay out of the cloud progress record. Review schedules include the target phrases being reviewed. The JSON account download is distinct from Passport’s route-specific import file.

With accounts configured, daily usage limits reset at UTC midnight. Guests on one network share an allowance. Signed-in learners each have their own. Conversation starts and Coach requests share 40 uses, photo reads and lesson generation allow 10 each, speech recognition allows 120, and generated playback allows 240. All learners together can use ten times each allowance, which caps the Sarvam credits spent in a day. Screens that ran out say when the limit resets. Recorded course audio does not consume this allowance.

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

## Hackathon

Built for **Learn a New Skill** (Resolution 04) at the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon). The [original plan](docs/PLAN.md) records the first idea and early phrase sources. Some of it has changed since.
