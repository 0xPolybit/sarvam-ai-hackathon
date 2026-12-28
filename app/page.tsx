"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BubbleChatIcon,
  Message01Icon,
  Cancel01Icon,
  LanguageSquareIcon,
  Route01Icon,
  Ticket01Icon,
  UserCircleIcon,
  Tick02Icon,
  Award01Icon,
  VolumeHighIcon,
  VolumeOffIcon,
  VolumeUpIcon,
} from "@hugeicons/core-free-icons";
import { appLanguageNames } from "../content/ui";
import { nameGreeting } from "../content/greetings";
import { languageOrder, routeKey as routeKeyFor } from "../content/languages";
import { cities, knownLanguageLimit, listeningStep, useParley } from "../lib/useParley";
import { phraseAudio } from "../lib/audio";
import { worldVariables } from "../brand/tokens";
import Auto from "./Auto";
import { AutoConversation, hasAutoConversation } from "./AutoConversation";
import City from "./City";
import { Fare } from "./Fare";
import { easeInOut, navigate, reduced } from "./motion";
import { Logo, Pom } from "./Pom";
import { RoadMap } from "./RoadMap";
import { ChapterGrid, ChapterScene } from "./ChapterGrid";
import { lessonIndex, isTest, isRide, rideStart } from "../content/chapters";
import { useSound } from "./useSound";
import dynamic from "next/dynamic";
import { EntryGate } from "./EntryGate";
import { Account, AccountProvider, Profile } from "./Account";
import { QuickPhrases } from "./QuickPhrases";
import { TicketBook } from "./TicketBook";
import { Ticket } from "./Ticket";
import { Listen, SpeakText } from "./Listen";
import { sceneLine } from "../content/lessonScenes";
import { introduceFamily } from "../content/familyScene";
import { VoiceAnswer } from "./VoiceAnswer";
import { FirstDay, FirstDayCard } from "./FirstDay";
import { CoachPhoto } from "./CoachPhoto";
import { Revisits } from "./Revisits";
import { Passport } from "./Passport";

const Coach = dynamic(() => import("./Coach").then(module => module.Coach));
const ExploreCity = dynamic(() => import("./ExploreCity").then(module => module.ExploreCity));
const CultureGuide = dynamic(() => import("./CultureGuide").then(module => module.CultureGuide));
const VoiceRide = dynamic(() => import("./VoiceRide").then(module => module.VoiceRide));

const greetings = {
  bn: "নমস্কার!",
  hi: "नमस्ते!",
  mr: "नमस्कार!",
  te: "నమస్కారం!",
  ta: "வணக்கம்!",
  gu: "નમસ્તે!",
  ur: "سلام!",
  kn: "ನಮಸ್ಕಾರ!",
  or: "ନମସ୍କାର!",
  ml: "നമസ്കാരം!",
  en: "Hello!",
} as const;
const compactTabs: Partial<Record<string, Partial<Record<typeof tabs[number]["screen"], string>>>> = {
  en: { book: "Phrases" },
  hi: { book: "वाक्यांश" },
  mr: { book: "वाक्यांश" },
  te: { book: "వాక్యాలు" },
  ta: { path: "கற்க", culture: "பாடங்கள்", book: "வாக்கியம்", coach: "Coach" },
  ml: { path: "പഠിക്കൂ", culture: "പാഠങ്ങൾ", book: "വാക്യം", coach: "Coach" },
};

const tabs = [
  { screen: "path", label: "Learn", icon: Route01Icon },
  { screen: "culture", label: "Chapters", icon: BubbleChatIcon },
  { screen: "coach", label: "Coach", icon: Message01Icon },
  { screen: "book", label: "My phrases", icon: Ticket01Icon },
  { screen: "profile", label: "Profile", icon: UserCircleIcon },
] as const;

function LaunchScreen() {
  return (
    <div className="launch" aria-hidden="true">
      <Logo size={54} />
    </div>
  );
}

export default function Page() {
  const [entry, setEntry] = useState<"checking" | "error" | "passed" | { siteKey: string }>("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/entry", {
      cache: "no-store",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Entry status unavailable");
        const status = await response.json();
        if (controller.signal.aborted) return;
        if (status.passed === true) {
          setEntry("passed");
        } else if (status.required === true && typeof status.siteKey === "string" && status.siteKey) {
          setEntry({ siteKey: status.siteKey });
        } else {
          throw new Error("Invalid entry status");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setEntry("error");
      });
    return () => controller.abort();
  }, [attempt]);

  const passEntry = useCallback(() => setEntry("passed"), []);

  if (entry === "checking") return <LaunchScreen />;
  if (typeof entry === "object") return <EntryGate siteKey={entry.siteKey} onPassed={passEntry} />;
  if (entry === "error") {
    return (
      <main className="entry-gate">
        <div className="entry-card">
          <Logo size={54} />
          <p className="entry-status" role="status">Couldn’t check access. Please try again.</p>
          <button className="key primary entry-retry" onClick={() => {
            setEntry("checking");
            setAttempt((value) => value + 1);
          }}>
            Try again
          </button>
        </div>
      </main>
    );
  }
  return <AccountProvider loading={<LaunchScreen />}><ParleyApp /></AccountProvider>;
}

function ParleyApp() {
  const sound = useSound();
  const parley = useParley(sound.play);
  const { screen, step, id, t, target, lang, appLanguage, route, error } =
    parley;
  const { phrases, progress, titles, solo, confirmed } = parley;
  const { chapter, moduleId, test, earned } = parley;
  const quickPhrases = <QuickPhrases home={lang} key={lang + target + appLanguage} target={target} language={appLanguage}
    routeKey={"parley-" + routeKeyFor(lang, target)} ride={parley.rideLessons} sound={sound} t={t} />;
  const [speaking, setSpeaking] = useState(false);
  const nameAudio = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (nameAudio.current) URL.revokeObjectURL(nameAudio.current);
    },
    [],
  );
  // The word is already in the tray, so it starts offset to its old key and animates back.
  const lifted = useRef<DOMRect>(null);
  const land = useCallback((word: HTMLElement | null) => {
    if (!word || !lifted.current || reduced()) return;
    const to = word.getBoundingClientRect();
    const from = lifted.current;
    word.animate(
      [
        {
          transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)`,
        },
        { transform: "none" },
      ],
      { duration: 260, easing: easeInOut },
    );
  }, []);
  useEffect(() => {
    function resetScroll() {
      if (document.activeElement instanceof HTMLInputElement) return;
      window.scrollTo(0, 0);
      document
        .querySelector("li:not(:first-child) > .stop[aria-current]")
        ?.scrollIntoView({ block: "center" });
    }
    if (screen === "path" && document.readyState !== "complete") {
      // Let the browser restore its scroll position before centering the route.
      let frame = 0;
      const afterLoad = () => { frame = requestAnimationFrame(resetScroll); };
      window.addEventListener("load", afterLoad, { once: true });
      return () => {
        window.removeEventListener("load", afterLoad);
        cancelAnimationFrame(frame);
      };
    }
    resetScroll();
  }, [screen, step, id, chapter]);
  useEffect(() => {
    document.documentElement.lang = appLanguage;
    document.documentElement.dir = appLanguage === "ur" ? "rtl" : "ltr";
  }, [appLanguage]);

  const setup =
    screen === "home" || screen === "interface" || screen === "city";
  const welcome = screen === "home" && !parley.settingsReturn;
  const SetupHeading = welcome ? "h2" : "h1";
  const onboardingSteps = [
    "home",
    "city",
    "sample",
    "name",
  ] as const;
  const onboarding = onboardingSteps.some((name) => name === screen);
  const tabbed = tabs.some((tab) => tab.screen === screen);
  const steps = test ? 3 : screen === "lesson" ? listeningStep + 1 : 6;
  const phrase = phrases[id];
  const typing =
    (screen === "lesson" && (test || (step >= 4 && !parley.listening))) || (screen === "ride" && solo);
  const textAnswer =
    screen === "sample" ||
    (screen === "lesson" && (test ? step === 0 : step === 4)) ||
    (screen === "ride" && solo && step === 0);
  const { completed } = progress;
  const next = parley.next < 0 ? titles.length - 1 : parley.next;
  const autoConversation = screen === "path" && chapter === "Getting around" && hasAutoConversation(target);
  const beforeFirstTest = parley.next === 3 && completed.includes(0) &&
    completed.includes(1) && completed.includes(2);
  const conversationButton = autoConversation && (
    <AutoConversation
      target={target}
      t={t}
      stopAudio={sound.stop}
      onTest={beforeFirstTest ? () => navigate("open", () => parley.start(3)) : undefined}
    />
  );
  const returnToMap = parley.next < 0 || parley.next <= moduleId;
  const companions = test
    ? (["auto", "taxi", "toto"] as const)
    : (["auto", "taxi", "toto", "bus", "taxi", "auto", "toto", "bus"] as const);
  const mood = error
    ? "oops"
    : confirmed
      ? "cheer"
      : step >= 2
        ? "think"
        : "happy";

  const cue = parley.chapterEntry && sceneLine(parley.chapterEntry.category, target);
  const introduction = screen === "lesson" && chapter === "Family relations" && step === 1 && parley.chapterEntry
    ? introduceFamily(target, phrase.native, parley.chapterEntry.category) : "";
  const replyPhrase = parley.chapterEntry?.reply;
  useEffect(() => {
    if (screen !== "lesson" || test) return;
    const text =
      step === 0 || step === 2 || step === 4 || step === listeningStep
        ? phrase?.native
        : step === 1
          ? replyPhrase
          : undefined;
    if (!text) return;
    const src = phraseAudio(target, text);
    if (src) sound.say(src, true);
  }, [
    screen,
    test,
    step,
    moduleId,
    target,
    phrase?.native,
    replyPhrase,
    sound.say,
  ]);
  useEffect(() => {
    if (!confirmed) return;
    const text =
      screen === "lesson"
        ? (test || step === 5) && phrases[parley.expected]?.native
        : screen === "ride" && parley.picked !== null && parley.picked >= 0
          ? phrases[parley.picked]?.native
          : undefined;
    if (!text) return;
    const src = phraseAudio(target, text);
    if (src) sound.say(src, true);
  }, [
    confirmed,
    screen,
    test,
    step,
    parley.expected,
    parley.picked,
    target,
    sound.say,
  ]);
  useEffect(() => {
    if (screen !== "reward" || test || parley.ride) return;
    const src = phraseAudio(target, phrases[id]?.native);
    if (src) sound.say(src, true);
  }, [screen, test, parley.ride, id, target, sound.say]);
  useEffect(() => {
    if (screen !== "sample" || parley.sampleStep !== 0) return;
    const src = phraseAudio(target, parley.samplePhrase.native);
    if (src) sound.say(src, true);
  }, [screen, parley.sampleStep, target, parley.samplePhrase.native, sound.say]);

  async function speakName() {
    const name = parley.studentName.trim();
    if (!name || speaking) return;
    setSpeaking(true);
    try {
      const response = await fetch("/api/say", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, language: appLanguage }),
      });
      if (!response.ok) throw new Error("Speech unavailable");
      const blob = await response.blob();
      if (nameAudio.current) URL.revokeObjectURL(nameAudio.current);
      const source = URL.createObjectURL(blob);
      nameAudio.current = source;
      sound.say(source);
    } catch {
      if (typeof speechSynthesis !== "undefined") {
        const utterance = new SpeechSynthesisUtterance(
          nameGreeting(appLanguage, name),
        );
        utterance.lang =
          appLanguage === "en"
            ? "en-IN"
            : appLanguage === "ur"
              ? "hi-IN"
              : `${appLanguage}-IN`;
        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
      }
    } finally {
      setSpeaking(false);
      parley.markNameSpoken(name);
    }
  }

  function replayName() {
    if (nameAudio.current) sound.say(nameAudio.current);
    else void speakName();
  }

  const typedAnswer = (
    <form
      id="answer"
      onSubmit={(event) => {
        event.preventDefault();
        if (screen === "sample") parley.sampleSubmit();
        else parley.submit();
      }}
    >
      <input
        aria-invalid={!!error}
        data-right={confirmed}
        readOnly={confirmed}
        aria-label={t("Answer") + " · " + route.label}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="go"
        spellCheck={false}
        value={parley.answer}
        onChange={(event) => parley.edit(event.target.value)}
        placeholder={t("Latin letters or") + " " + route.label}
      />
    </form>
  );
  const spokenGoal = phrases[screen === "ride" ? Math.min(step, 5) : parley.expected];
  function skipExercise() {
    sound.stop();
    parley.skipExercise();
  }

  const voiceAnswer = (
    <>
      <VoiceAnswer
        key={`${screen}-${step}-${id}-${parley.expected}-${moduleId}-${test ? "t" : "l"}`}
        language={target}
        disabled={confirmed}
        t={t}
        retryGoal={spokenGoal}
        onResult={(transcript) => {
          parley.edit(transcript);
          return parley.submit(transcript, true);
        }}
      />
      <button type="button" className="link skip-exercise" disabled={confirmed} onClick={skipExercise}>
        {t("I can't speak")}
      </button>
    </>
  );
  const answer = textAnswer ? typedAnswer : voiceAnswer;
  const ticket = (n: number, action?: ReactNode) => (
    <Ticket
      key={n}
      action={action}
      city={route.city}
      code={route.code}
      number={n + 1}
      language={target}
      native={phrases[n].native}
      roman={phrases[n].roman}
      meaning={phrases[n].meaning}
      meaningLanguage={appLanguage}
      onSay={sound.say}
      listenLabel={t("Listen") + ": " + phrases[n].roman}
    >
      {screen === "book" && (
        <p>
          {progress.earnedAt[n]
            ? t("Earned {date}", {
                date: new Intl.DateTimeFormat(appLanguage, {
                  dateStyle: "medium",
                }).format(new Date(progress.earnedAt[n])),
              })
            : t("Earned date unavailable")}
        </p>
      )}
      {earned.includes(n) &&
        (screen === "book" || screen === "reward") &&
        (progress.punched.includes(n) ? (
          <b className="stamp">{t("Used in {city}", { city: route.city })}</b>
        ) : (
          <button className="key" onClick={() => parley.punch(n)}>
            {t("I used this today")}
          </button>
        ))}
    </Ticket>
  );
  const scene = (
    <div className="journey">
      <Auto
        city={target}
        reaction={parley.active ? parley.reaction : ""}
        beat={step}
      />
      {screen === "ride" && (error || parley.reply) && (
        <span key={parley.reaction + step} className="speech">
          {error ? t("Try again") : parley.reply}
        </span>
      )}
    </div>
  );

  return (
    <main
      className={screen}
      data-reaction={parley.active ? parley.reaction : undefined}
      style={worldVariables(screen === "home" ? "kn" : setup ? lang : target)}
    >
      <header>
        {((screen === "home" && parley.settingsReturn) ||
          screen === "interface" ||
          screen === "city" ||
          screen === "sample" ||
          screen === "name") && (
          <button
            className="icon"
            aria-label={t("Back")}
            onClick={() => navigate("back", parley.goBack)}
          >
            <HugeiconsIcon className="mirror" icon={ArrowLeft01Icon} strokeWidth={2.4} />
          </button>
        )}
        {welcome && <Logo size={22} />}
        {onboarding && parley.freshOnboarding && (
          <span
            className="dots"
            role="img"
            aria-label={t("{step} of {total}", {
              step: onboardingSteps.indexOf(screen as (typeof onboardingSteps)[number]) + 1,
              total: onboardingSteps.length,
            })}
          >
            {onboardingSteps.map((name) => (
              <span key={name} data-on={name === screen} />
            ))}
          </span>
        )}
        {screen === "home" && (
          <button
            className="icon app-language"
            aria-label={t("Change app language")}
            onClick={() => navigate("forward", parley.changeAppLanguage)}
          >
            <HugeiconsIcon icon={LanguageSquareIcon} strokeWidth={2.2} />
          </button>
        )}
        {tabbed && (
          <button
            className="chip"
            aria-label={t("Change route")}
            onClick={() => navigate("forward", parley.changeRoute)}
          >
            <span lang={lang}>{cities[lang].label}</span>
            <HugeiconsIcon
              className="mirror"
              icon={ArrowRight01Icon}
              size={16}
              strokeWidth={2.6}
            />
            <span lang={target}>{route.label}</span>
          </button>
        )}
        {(parley.active || screen === "reward" || screen === "day") && (
          <button
            className="icon"
            aria-label={t(
              screen === "reward" ? "Learn" : "Back to lessons",
            )}
            onClick={() => navigate("close", parley.goBack)}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
          </button>
        )}
        {parley.active && (
          <div
            role="progressbar"
            aria-label={t("Practice progress")}
            aria-valuemin={0}
            aria-valuemax={steps}
            aria-valuenow={step + 1}
            className="track"
          >
            <span
              style={{
                transform: `translateX(${((step + 1) / steps - 1) * 100}%)`,
              }}
            />
          </div>
        )}
        {(tabbed ||
          parley.active ||
          screen === "day" ||
          screen === "sample" ||
          screen === "name") && (
          <button
            className="icon sound-toggle"
            aria-label={t("Sound")}
            aria-pressed={sound.enabled}
            onClick={sound.toggle}
          >
            <HugeiconsIcon
              icon={sound.enabled ? VolumeHighIcon : VolumeOffIcon}
              strokeWidth={2.2}
            />
          </button>
        )}
      </header>
      {screen === "sample" && (
        <progress className="setup-meter" aria-label={t("Your first phrase")} max={3} value={1 + parley.sampleStep} />
      )}

      {setup && (
        <>
          {welcome && (
            <h1 className="pitch">{t("Learn to talk like a local in your next Indian city")}</h1>
          )}
          <div className="hello" key={screen}>
            {screen === "city" ? (
              scene
            ) : (
              <>
                {screen === "home" ? (
                  (["hi", "bn", "kn"] as const).map((language) => (
                    <span
                      key={language}
                      className="bubble"
                      data-at={language}
                      lang={language}
                    >
                      {greetings[language]}
                    </span>
                  ))
                ) : (
                  <span className="bubble" data-at="hi" lang={lang}>
                    {greetings[lang]}
                  </span>
                )}
                <Pom size={168} mood={screen === "home" ? "cheer" : "happy"} />
              </>
            )}
          </div>
          <section className="sheet" key={screen + "-sheet"}>
            <SetupHeading>
              {t(
                screen === "home"
                  ? "Which languages do you already know?"
                  : screen === "interface"
                    ? "Which language should the app use?"
                    : "Which language do you want to learn?",
              )}
            </SetupHeading>
            {screen === "home" && (
              <p>{t("Pick up to three.")}</p>
            )}
            {screen === "interface" &&
              parley.appOptions.map((language) => (
                <button
                  className="key choice"
                  key={language}
                  onClick={() =>
                    navigate("back", () =>
                      parley.chooseAppLanguage(language),
                    )
                  }
                >
                  <strong lang={language}>{appLanguageNames[language]}</strong>
                  <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} strokeWidth={2.4} />
                </button>
              ))}
            {screen === "home" && (
              <div className="language-grid">
                {languageOrder.map((language) => {
                  const selected = parley.knownLanguages.includes(language);
                  return (
                    <button
                      className="key choice"
                      key={language}
                      aria-pressed={selected}
                      disabled={!selected && parley.knownLanguages.length >= knownLanguageLimit}
                      onClick={() => parley.toggleKnownLanguage(language)}
                    >
                      <span>
                        <strong lang={language}>{cities[language].label}</strong>
                        <span>{cities[language].names[appLanguage]}</span>
                      </span>
                      {selected && <HugeiconsIcon icon={Tick02Icon} size={20} strokeWidth={2.4} />}
                    </button>
                  );
                })}
              </div>
            )}
            {screen === "city" && <details className="local-tip">
              <summary>{t("Suggested from languages you know")}</summary>
              {[...parley.availableRoutes].map(([city, home]) => (
                <div className="route-preview" key={city}>
                  <div>
                    <strong>{cities[home].names[appLanguage]} → {cities[city].names[appLanguage]}</strong>
                    <p data-spoken={cities[city].morning.native} lang={city} dir="auto">{cities[city].morning.native}</p>
                    <p data-spoken={cities[city].morning.native}>{cities[city].morning.roman}</p>
                  </div>
                  <Listen language={city} text={cities[city].morning.native}
                    label={t("Listen") + ": " + cities[city].names[appLanguage]} onPlay={sound.replay} />
                </div>
              ))}
            </details>}
            {screen === "city" &&
              [...parley.availableRoutes.keys()].map((city) => (
                <button
                  className="key choice"
                  key={city}
                  onClick={() =>
                    navigate("forward", () => parley.chooseCity(city))
                  }
                >
                  <City code={city} />
                  <span>
                    <strong>{cities[city].names[appLanguage]}</strong>
                    <span>{t("for {city}", { city: cities[city].city })}</span>
                  </span>
                  <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} strokeWidth={2.4} />
                </button>
              ))}
          </section>
        </>
      )}

      {screen === "home" && (
        <div className="dock">
          <button
            className="key primary"
            disabled={!parley.knownLanguages.length}
            onClick={() => navigate("forward", parley.continueToRoutes)}
          >
            {t("Continue")}
          </button>
        </div>
      )}

      {screen === "sample" && (
        <>
          <section className="content" key={parley.sampleStep}>
            <div className="ask">
              <Pom
                mood={
                  confirmed
                    ? "cheer"
                    : error
                      ? "oops"
                      : parley.sampleStep === 2
                        ? "think"
                        : "happy"
                }
                size={88}
              />
              <div className="bubble">
                <h1 aria-live="polite">
                  <span className="swap" key={parley.sampleStep}>
                    {[
                      t("Your first phrase"),
                      t("What does it mean?"),
                      t("Type the phrase"),
                    ][parley.sampleStep]}
                  </span>
                </h1>
              </div>
            </div>
            <div className="step" key={parley.sampleStep}>
              {parley.sampleStep === 0 && (
                <Ticket
                  city={route.city}
                  code={route.code}
                  number={1}
                  language={target}
                  native={parley.samplePhrase.native}
                  roman={parley.samplePhrase.roman}
                  meaning={t("Good morning")}
                  meaningLanguage={appLanguage}
                  onSay={sound.say}
                  listenLabel={t("Listen") + ": " + parley.samplePhrase.roman}
                />
              )}
              {parley.sampleStep === 1 && (
                <>
                  <div className="prompt-phrase">
                    <h2 data-spoken={parley.samplePhrase.native}>{parley.samplePhrase.roman}</h2>
                    <Listen
                      language={target}
                      text={parley.samplePhrase.native}
                      label={t("Listen") + ": " + parley.samplePhrase.roman}
                      onPlay={sound.say}
                    />
                  </div>
                  {parley.sampleOptions.map((option, i) => (
                    <button
                      className="key"
                      key={i}
                      data-wrong={!!error && parley.picked === i}
                      data-right={confirmed && parley.picked === i}
                      disabled={confirmed}
                      onClick={() => parley.sampleChooseMeaning(i)}
                    >
                      <span lang={appLanguage}>{option}</span>
                    </button>
                  ))}
                </>
              )}
              {parley.sampleStep === 2 && (
                <>
                  <h2 lang={appLanguage}>{t("Good morning")}</h2>
                  {answer}
                </>
              )}
            </div>
          </section>
          <div className="dock" data-retry={!!error}>
            <p role="status">{error}</p>
            {parley.sampleStep === 0 && (
              <button
                className="key primary"
                onClick={() => navigate("forward", parley.sampleContinue)}
              >
                {t("Continue")}
              </button>
            )}
            {parley.sampleStep === 0 && quickPhrases}
            {parley.sampleStep === 2 && (
              <button
                className="key primary"
                form="answer"
                disabled={confirmed || !parley.answer.trim()}
              >
                {t("Check answer")}
              </button>
            )}
          </div>
        </>
      )}

      {screen === "name" && (
        <>
          <section className="content name-step">
            <div className="ask">
              <Pom mood={parley.nameDone ? "cheer" : "happy"} size={88} />
              <div className="bubble">
                <h1 aria-live="polite">
                  <span className="swap" key={parley.nameDone ? "done" : "ask"}>
                    {parley.nameDone
                      ? nameGreeting(appLanguage, parley.studentName)
                      : t("What's your name?")}
                  </span>
                </h1>
              </div>
            </div>
            {!parley.nameDone ? (
              <form
                id="name-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void speakName();
                }}
              >
                <input
                  aria-label={t("Your name")}
                  autoComplete="name"
                  autoFocus
                  maxLength={50}
                  placeholder={t("Your name")}
                  value={parley.studentName}
                  onChange={(event) => parley.editName(event.target.value)}
                />
              </form>
            ) : (
              <div className="name-card">
                <span>{parley.studentName}</span>
                <button
                  type="button"
                  className="listen"
                  aria-label={t("Listen")}
                  onClick={replayName}
                >
                  <HugeiconsIcon
                    icon={VolumeUpIcon}
                    size={20}
                    strokeWidth={2.2}
                  />
                </button>
              </div>
            )}
          </section>
          <div className="dock">
            {!parley.nameDone && <button className="link" disabled={speaking}
              onClick={() => navigate("forward", () => parley.finishOnboarding(true))}>{t("Skip for now")}</button>}
            {!parley.nameDone ? (
              <button
                className="key primary"
                form="name-form"
                disabled={speaking || !parley.studentName.trim()}
              >
                {t("Say it back")}
              </button>
            ) : (
              <Account t={t} finish={() => parley.finishOnboarding()} />
            )}
          </div>
        </>
      )}

      {screen === "path" && (
        <>
          <div className="hero">
            <h1>{t(chapter)}</h1>
            <p>
              {t(
                chapter === "Getting around"
                  ? "Learn {language} to take an auto in {city}"
                  : "Learn {language} for {city}",
                { language: route.names[appLanguage], city: route.city },
              )}
            </p>
            <p>
              {t("{done} of {total} complete", {
                done: completed.length,
                total: titles.length,
              })}
            </p>
            <progress className="chapter-meter" aria-label={t(chapter)} value={completed.length} max={titles.length} />
            <FirstDayCard city={route.city} routeKey={"parley-" + routeKeyFor(lang, target)} t={t}
              onOpen={() => navigate("open", () => parley.show("day"))} />
            <div className="quick-actions">
              {quickPhrases}
              <CoachPhoto key={lang + target + appLanguage} target={target} language={appLanguage}
                routeKey={"parley-" + routeKeyFor(lang, target)} sound={sound.enabled} say={sound.say} t={t} />
            </div>
            {!beforeFirstTest && conversationButton}
            {chapter === "Getting around" && target === "hi" && completed.includes(rideStart) && (
              <VoiceRide t={t} enabled={sound.enabled} stopAudio={sound.stop} />
            )}
          </div>
          <ChapterScene chapter={chapter} />
          <RoadMap
            name={lang + target + chapter}
            stops={titles.map((title, i) => ({
              key: title,
              title: isTest(i) ? (
                <span className="stop-test">
                  <HugeiconsIcon icon={Award01Icon} size={20} />
                  {title}
                </span>
              ) : (
                title
              ),
              sub:
                completed.includes(i) &&
                (isRide(chapter, i)
                  ? i === rideStart + 1 &&
                    t("Best {score}/5", { score: progress.score })
                  : !isTest(i) && phrases[lessonIndex(i)].roman),
              state: completed.includes(i)
                ? "done"
                : i === next
                  ? "now"
                  : "locked",
              stateLabel: t(completed.includes(i) ? "Completed" : "Locked"),
              onPress: () => navigate("open", () => parley.start(i)),
            }))}
            destination={
              <>
                <span className="signboard">{t(chapter)}</span>
                <City code={target} />
              </>
            }
          />
          <div className="dock floating">
            {beforeFirstTest && conversationButton}
            <button
              className="key primary"
              onClick={() => navigate("open", () => parley.start(next))}
            >
              {t(
                parley.next < 0
                  ? "Replay"
                  : completed.length
                    ? "Continue"
                    : "Start",
              )}
              {": "}
              {titles[next]}
            </button>
          </div>
        </>
      )}

      {screen === "day" && (
        <>
          {scene}
          <FirstDay key={lang + target + appLanguage} route={route} target={target} language={appLanguage}
            routeKey={"parley-" + routeKeyFor(lang, target)} ride={parley.rideLessons}
            sound={sound.enabled} say={sound.say} stopAudio={sound.stop} t={t}
            onExit={() => navigate("close", parley.goBack)} />
        </>
      )}

      {screen === "culture" && (
        <>
          <ChapterGrid
            chapterDone={parley.chapterDone}
            t={t}
            onSelect={(topic) =>
              navigate("back", () => parley.selectChapter(topic))
            }
          />
          <section className="photo-practice" aria-labelledby="photo-practice-title">
            <h2 id="photo-practice-title">{t("Learn from what you see")}</h2>
            <p>{t("Photograph a menu or sign, then practise talking about it.")}</p>
            <CoachPhoto key={lang + target + appLanguage} target={target} language={appLanguage}
              routeKey={"parley-" + routeKeyFor(lang, target)} sound={sound.enabled} say={sound.say} t={t} />
          </section>
          <CultureGuide key={target} city={route.city} target={target} language={appLanguage} t={t} />
          <ExploreCity key={lang + target + appLanguage} city={route.city} target={target}
            language={appLanguage} routeKey={"parley-" + routeKeyFor(lang, target)}
            sound={sound.enabled} say={sound.say} t={t} />
        </>
      )}

      {screen === "coach" && (
        <Coach
          key={lang + target + appLanguage}
          home={lang}
          target={target}
          language={appLanguage}
          routeKey={"parley-" + routeKeyFor(lang, target)}
          sound={sound.enabled}
          say={sound.say}
        />
      )}

      {screen === "profile" && (
        <Profile routeKey={"parley-" + routeKeyFor(lang, target)} t={t} known={parley.knownLanguages} language={appLanguage}
          course={t("Learn {language} for {city}", { language: route.names[appLanguage], city: route.city })}
          changeLanguage={() => navigate("forward", parley.changeAppLanguage)} />
      )}

      {screen === "book" && (
        <section className="content">
          <h1>{t("My phrases")}</h1>
          <div className="phrase-tools">
            <div className="phrase-launch">
              {quickPhrases}
              <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} strokeWidth={2} />
            </div>
            <div className="play-preferences" role="group" aria-label={t("Listen")}>
              <button className="chip" aria-pressed={sound.speed !== 1}
                onClick={() => sound.setSpeed(sound.speed === 1 ? 0.75 : 1)}>{t("Listen")} · 0.75×</button>
              <button className="chip" aria-pressed={sound.repeat}
                onClick={() => sound.setRepeat(!sound.repeat)}>↻ 3×</button>
            </div>
          </div>
          <Passport key={lang + target + appLanguage} city={route.city} target={target}
            language={appLanguage} routeKey={"parley-" + routeKeyFor(lang, target)}
            chapterDone={parley.chapterDone} sound={sound.enabled} t={t} />
          <Revisits key={"revisits-" + lang + target} target={target} routeKey={"parley-" + routeKeyFor(lang, target)}
            say={sound.say} play={sound.play} t={t} />
          {earned.length === 0 && (
            <div className="empty">
              <div className="phrase-scene">
                <City code={target} />
                <Pom size={104} mood="think" />
              </div>
              <p>{t("Finish your first lesson to save a phrase.")}</p>
              <button
                className="key primary"
                onClick={() => navigate("open", () => parley.start(0))}
              >
                {t("Start")}
              </button>
            </div>
          )}
          {earned.length > 0 && (
            <TicketBook
              earned={earned}
              phrases={phrases}
              language={target}
              recallLanguage={parley.recallLanguage}
              appLanguage={appLanguage}
              t={t}
              ticket={ticket}
              play={sound.play}
              say={sound.say}
            />
          )}
        </section>
      )}

      {screen === "lesson" && (
        <section className="content" key={id}>
          <div className="ask">
            <Pom
              vehicle={companions[step]}
              mood={mood}
              size={88}
              wink={!test && step === 2 && id === 4}
            />
            <div className="bubble">
              {!test && parley.reply && !error && (
                <span className="praise" key={step}>
                  {parley.reply}
                </span>
              )}
              <h1 aria-live="polite">
                <span className="swap" key={step}>
                  {test
                    ? titles[moduleId]
                    : [
                        t("Meet the phrase"),
                        t("Make the connection"),
                        t("What does it mean?"),
                        t("Put it together"),
                        t("Type the phrase"),
                        parley.review
                          ? progress.pending.includes(parley.reviewId)
                            ? t("Say that phrase again")
                            : parley.reviewId === id
                              ? t("Say from memory")
                              : t("Recall an earlier phrase")
                          : t("Say from memory"),
                        cue ? t("Which phrase fits?") : !parley.ridePhrase
                          ? t("Translate from memory")
                          : id === 4
                            ? t("Ask for a lower fare.")
                            : parley.prompts[id],
                        t("What did you hear?"),
                      ][step]}
                </span>
              </h1>
            </div>
          </div>
          <div className="step" key={step}>
            {test ? (
              <>
                <p>{t("Translate from memory")}</p>
                <h2 lang={parley.recallLanguage}>
                  {phrases[parley.expected].recall}
                </h2>
              </>
            ) : (
              <>
                {(step <= 1 || step === 4) && ticket(id)}
                {step === 1 && (
                  <p className="bridge" lang={appLanguage}>
                    {phrase.bridge}
                    {parley.chapterEntry?.source && (
                      <>
                        {" "}
                        <a
                          href={parley.chapterEntry.source}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t("Source")}
                        </a>
                      </>
                    )}
                    {parley.chapterEntry?.reply && (
                      <span className="lesson-reply">
                        <strong data-spoken={parley.chapterEntry.reply} lang={target}>
                          {parley.chapterEntry.reply}
                        </strong>
                        <Listen
                          language={target}
                          text={parley.chapterEntry.reply}
                          label={
                            t("Listen") +
                            ": " +
                            parley.chapterEntry.replyRoman
                          }
                          onPlay={sound.say}
                        />
                        <span data-spoken={parley.chapterEntry.reply}>{parley.chapterEntry.replyRoman}</span>
                      </span>
                    )}
                  </p>
                )}
                {introduction && (
                  <div className="family-scene">
                    <p>{t("Who’s in the photo?")}</p>
                    <strong lang={target} dir="auto" data-spoken={introduction}>{introduction}</strong>
                    <SpeakText language={target} text={introduction}
                      label={t("Listen")} unavailable={t("Audio unavailable")} onPlay={sound.say} />
                  </div>
                )}
                {step === 1 && parley.ridePhrase && (
                  <div className="family-scene">
                    <p>{parley.prompts[id]}</p>
                    <strong lang={target} dir="auto">{phrase.native}</strong>
                  </div>
                )}
                {step === 2 && (
                  <>
                    <div className="prompt-phrase">
                      <h2 data-spoken={phrase.native}>{phrase.roman}</h2>
                      <Listen
                        language={target}
                        text={phrase.native}
                        label={t("Listen") + ": " + phrase.roman}
                        onPlay={sound.say}
                      />
                    </div>
                    {parley.order(parley.choices).map((i) => (
                      <button
                        className="key"
                        key={i}
                        data-wrong={!!error && parley.picked === i}
                        data-right={confirmed && parley.picked === i}
                        disabled={confirmed}
                        onClick={() => parley.chooseMeaning(i)}
                      >
                        <span lang={appLanguage}>{phrases[i].meaning}</span>
                      </button>
                    ))}
                  </>
                )}
                {cue && (step === 3 || step === 6) && (
                  <div className="lesson-scene">
                    {parley.chapterEntry?.category === "Turn left" && <span aria-hidden="true">←</span>}
                    {parley.chapterEntry?.category === "Turn right" && <span aria-hidden="true">→</span>}
                    {parley.chapterEntry?.category === "Go straight" && <span aria-hidden="true">↑</span>}
                    <strong lang={target} dir="auto" data-spoken={cue}>{cue}</strong>
                    <SpeakText language={target} text={cue} label={t("Listen") + ": " + cue}
                      unavailable={t("Audio unavailable")} onPlay={sound.replay} />
                  </div>
                )}
                {step === 3 && (
                  <>
                    <h2 lang={appLanguage}>{phrase.meaning}</h2>
                    <div
                      className="tray"
                      aria-live="polite"
                      data-right={confirmed}
                    >
                      {parley.built.map((i) => (
                        <span
                          key={i}
                          ref={i === parley.built.length - 1 ? land : undefined}
                        >
                          {parley.chunks[i]}
                        </span>
                      ))}
                      {parley.built.length === 0 && (
                        <p>{t("Tap the pieces in order")}</p>
                      )}
                    </div>
                    <div className="chunks">
                      {parley.order(parley.pieces.map((_, i) => i)).map((i) => (
                        <button
                          className="key"
                          key={i}
                          data-wrong={!!error && parley.picked === i}
                          data-used={parley.built.includes(i)}
                          disabled={confirmed || parley.built.includes(i)}
                          onClick={(event) => {
                            lifted.current =
                              event.currentTarget.getBoundingClientRect();
                            parley.choosePiece(i);
                          }}
                        >
                          {parley.pieces[i]}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {parley.listening && (
                  <div className="listening-exercise">
                    <button
                      className="key primary listening-play"
                      onClick={() => {
                        const src = phraseAudio(target, phrase.native);
                        if (src) sound.replay(src);
                      }}
                    >
                      <HugeiconsIcon icon={VolumeUpIcon} size={24} aria-hidden="true" />
                      {t("Listen")}
                    </button>
                    {parley.order(parley.listeningChoices).map((i) => (
                      <button
                        className="key"
                        key={i}
                        data-wrong={!!error && parley.picked === i}
                        data-right={confirmed && parley.picked === i}
                        disabled={confirmed}
                        onClick={() => parley.chooseListening(i)}
                      >
                        <span lang={target}>{phrases[i].native}</span>
                        <span>{phrases[i].roman}</span>
                      </button>
                    ))}
                    <button type="button" className="link skip-exercise" disabled={confirmed} onClick={skipExercise}>
                      {t("I can't hear")}
                    </button>
                  </div>
                )}
                {step === 5 && (
                  <h2 lang={parley.recallLanguage}>
                    {phrases[parley.expected].recall}
                  </h2>
                )}
                {step === 6 && chapter === "Family relations" && parley.chapterEntry && (
                  <div className="family-scene">
                    <p>{t("Who’s in the photo?")}</p>
                    <strong lang={target} dir="auto">{introduceFamily(target, "____", parley.chapterEntry.category)}</strong>
                  </div>
                )}
                {step === 6 && cue && (
                  <details className="local-tip">
                    <summary>{t("Hint")}</summary>
                    <p lang={parley.recallLanguage} dir="auto">{phrase.recall}</p>
                  </details>
                )}
                {step === 6 && !cue && !parley.ridePhrase && (
                  <h2 lang={parley.recallLanguage}>{phrase.recall}</h2>
                )}
                {step === 6 && parley.ridePhrase && id === 1 && (
                  <h2>{route.place}</h2>
                )}
                {step === 6 && parley.ridePhrase && id === 4 && (
                  <p className="bridge">
                    {t("To agree, say")} <b>{phrases[5].roman}</b> (
                    {phrases[5].meaning}). {t("To object, say")}{" "}
                    <b>{parley.objection.roman}</b> ({parley.objection.meaning}
                    ).
                  </p>
                )}
              </>
            )}
          </div>
          {typing && answer}
        </section>
      )}

      {screen === "ride" && (
        <>
          {scene}
          <section className="content">
            <h1>
              <span className="swap" key={step}>
                {step < 4
                  ? parley.prompts[step]
                  : t(step === 4 ? "How does that sound?" : "Deal?")}
              </span>
            </h1>
            {step >= 4 && (
              <article className="meter">
                <span>{t("Practice fare")}</span>
                <Fare value={parley.fare} />
                {parley.saving > 0 && (
                  <span className="saving">
                    {t("₹{amount} lower", { amount: parley.saving })}
                  </span>
                )}
              </article>
            )}
            {solo ? (
              answer
            ) : (
              <div className="step" key={step}>
                {(step < 4
                  ? parley.order([step, (step + 2) % 5, (step + 1) % 5])
                  : step === 4
                    ? [4, 6, 5]
                    : [5]
                ).map((i) => (
                  <div className="say-row" key={i}>
                    <button
                      className="key say"
                      data-wrong={!!error && parley.picked === i}
                      data-right={confirmed && parley.picked === i}
                      disabled={confirmed}
                      onClick={() => parley.turn(i)}
                    >
                      <strong>{phrases[i].roman}</strong>{" "}
                      <span lang={appLanguage}>{phrases[i].meaning}</span>
                    </button>
                    <Listen
                      language={target}
                      text={phrases[i].native}
                      label={t("Listen") + ": " + phrases[i].roman}
                      onPlay={sound.say}
                    />
                  </div>
                ))}
              </div>
            )}
            {step >= 4 && (
              <button
                className="link"
                disabled={confirmed}
                onClick={() => parley.turn(-1)}
              >
                {t("No thanks, walk away")}
              </button>
            )}
          </section>
        </>
      )}

      {screen === "reward" && (
        <>
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 37) % 100}%`,
                  animationDelay: `${(i % 6) * 60}ms`,
                }}
              />
            ))}
          </div>
          <section className="content">
            <Pom
              size={!parley.ride ? 128 : 168}
              mood={parley.left ? "happy" : "cheer"}
            />
            <h1>
              {t(
                test
                  ? "Test passed!"
                  : !parley.ride
                    ? "Ticket earned!"
                    : "Ride complete!",
              )}
            </h1>
            {test ? (
              <p>{t("{score}/3 first tries", { score: parley.testScore })}</p>
            ) : !parley.ride ? (
              ticket(id)
            ) : (
              <article className="meter">
                <span>{parley.place}</span>
                <strong>
                  {parley.left ? t("Walked away") : "₹" + parley.fare}
                </strong>
                {solo && (
                  <span>
                    {t("{score}/5 first tries", { score: parley.firstTry })}
                  </span>
                )}
              </article>
            )}
          </section>
          <div className="dock">
            <button
              className="key primary"
              onClick={() =>
                returnToMap
                  ? navigate("close", () => parley.show("path"))
                  : navigate("forward", () => parley.start(next))
              }
            >
              {returnToMap
                ? t("Back to lessons")
                : t("Continue") + ": " + titles[next]}
            </button>
          </div>
        </>
      )}

      {parley.active && (
        <div className="dock" data-retry={!!error}>
          <p role="status">{error}</p>
          {screen === "lesson" && !test && step < 2 && (
            <button className="key primary" onClick={parley.advance}>
              {t("Continue")}
            </button>
          )}
          {typing && textAnswer && (
            <button
              className="key primary"
              form="answer"
              disabled={confirmed || !parley.answer.trim()}
            >
              {t("Check answer")}
            </button>
          )}
        </div>
      )}

      {tabbed && (
        <nav>
          {tabs.map((tab, i) => (
            <button
              key={tab.screen}
              aria-label={t(tab.label)}
              aria-current={tab.screen === screen ? "page" : undefined}
              onClick={() => {
                if (tab.screen === screen) return;
                const from = tabs.findIndex((other) => other.screen === screen);
                navigate(i > from ? "forward" : "back", () => {
                  parley.show(tab.screen);
                });
              }}
            >
              <HugeiconsIcon icon={tab.icon} strokeWidth={2.2} />
              {compactTabs[appLanguage]?.[tab.screen] ?? t(tab.label)}
            </button>
          ))}
        </nav>
      )}
    </main>
  );
}
