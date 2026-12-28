import { browserStorage } from "./browserStorage";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  chapters,
  chapterStops,
  chapterMeaningLabel,
  isTest,
  isRide,
  rideStart,
  lessonModule,
  lessonIndex,
  moduleCount,
  type Chapter,
  type Target,
} from "../content/chapters";
import {
  cities,
  languageOrder,
  parseRoute,
  routeKey as routeKeyFor,
  suggestions,
  type LanguageCode,
} from "../content/languages";
import { newTargets } from "../content/targets";
import { rideMeanings } from "../content/translations";
import course from "../content/course.json";
import delhi from "../content/delhi.json";
import kolkata from "../content/kolkata.json";
import { motion } from "../brand/tokens";
import { normalizePhrase } from "./audio";
import { respond, firstTries } from "./ride";
import { isCloseAnswer, matchesAnswer, matchesSpeech, recordReview, reviewPhrase } from "./learning";
import { appLanguages, translate, type AppLanguage } from "../content/ui";

export { cities };
export type Language = LanguageCode;
export type { Target };

type LocalText = Partial<Record<AppLanguage, string>> & { en: string };
type RideSource = {
  native: string;
  roman: string;
  alternatives?: string[];
  meaning: LocalText;
  bridge?: LocalText;
};
const legacyRides: Record<"kn" | "hi" | "bn", RideSource[]> = {
  kn: course as unknown as RideSource[],
  hi: delhi as unknown as RideSource[],
  bn: kolkata as unknown as RideSource[],
};
const sharedRideMeaning: Record<string, { hi: string; bn: string }> = {
  Hello: { hi: "नमस्ते", bn: "নমস্কার" },
  "I need to go to {place}": {
    hi: "मुझे {place} जाना है",
    bn: "{place} যেতে হবে",
  },
  "Please turn on the meter": {
    hi: "मीटर चालू कीजिए",
    bn: "মিটার চালু করুন",
  },
  "How much is the fare?": { hi: "किराया कितना है?", bn: "ভাড়া কত?" },
  "Please lower it a little": {
    hi: "थोड़ा कम कीजिए",
    bn: "একটু কম করুন",
  },
  Okay: { hi: "ठीक है", bn: "ঠিক আছে" },
  "That’s too much": { hi: "बहुत ज़्यादा है", bn: "খুব বেশি" },
};

function genericBridge(
  target: Target,
  roman: string,
  meaning: LocalText,
): Record<AppLanguage, string> {
  const text = (language: AppLanguage) => meaning[language] ?? meaning.en;
  const name = (language: AppLanguage) =>
    cities[target].names[language] ?? cities[target].name;
  return Object.fromEntries(
    appLanguages.map((language) => [
      language,
      translate(
        language,
        "In {language}, say “{roman}” to mean “{meaning}”.",
        {
          language: name(language),
          roman,
          meaning: text(language),
        },
      ),
    ]),
  ) as Record<AppLanguage, string>;
}

function rideSource(home: Language, target: Target): RideSource[] {
  if (target !== "kn" && target !== "hi" && target !== "bn")
    return newTargets[target].ride;
  const entries = legacyRides[target];
  if (target === "kn" && (home === "bn" || home === "hi"))
    return entries.map((entry) => ({
      ...entry,
      bridge: (entry as RideSource & {
        bridge?: Record<"bn" | "hi", LocalText>;
      }).bridge?.[home],
    }));
  if (target === "hi" && home === "bn")
    return entries.map((entry) => ({
      ...entry,
      bridge: (entry as { bridge: LocalText }).bridge,
    }));
  if (target === "bn" && home === "hi")
    return entries.map((entry) => ({
      ...entry,
      bridge: (entry as { bridge: LocalText }).bridge,
    }));
  return entries.map((entry) => ({ ...entry, bridge: undefined }));
}
function localizedRide(lang: Language, target: Target) {
  return rideSource(lang, target).map((entry) => {
    const shared = sharedRideMeaning[entry.meaning.en];
    const generated = rideMeanings[entry.meaning.en] ?? {};
    const meaning = Object.fromEntries(
      appLanguages.map((language) => [
        language,
        language === "en"
          ? entry.meaning.en
          : (entry.meaning[language] ??
            (language === "hi" || language === "bn"
              ? shared?.[language]
              : undefined) ??
            generated[language] ??
            entry.meaning.en),
      ]),
    ) as Record<AppLanguage, string>;
    const bridge: Record<AppLanguage, string> = entry.bridge
      ? (Object.fromEntries(
          appLanguages.map((language) => [
            language,
            entry.bridge?.[language] ?? entry.bridge?.en ?? meaning[language],
          ]),
        ) as Record<AppLanguage, string>)
      : genericBridge(target, entry.roman, meaning);
    return { ...entry, meaning, bridge };
  });
}

export type Screen =
  | "home"
  | "interface"
  | "city"
  | "sample"
  | "name"
  | "path"
  | "lesson"
  | "ride"
  | "reward"
  | "profile"
  | "book"
  | "culture"
  | "coach"
  | "day";
export type OnboardingStage =
  | "home"
  | "interface"
  | "city"
  | "sample"
  | "name";
type OnboardingState = {
  stage: OnboardingStage;
  home?: Language;
  target?: Target;
  sampleStep?: number;
  name?: string;
  nameDone?: boolean;
};
const onboardingKey = "parley-onboarding";
const knownLanguagesKey = "parley-known-languages";
const nameKey = "parley-name";
export const knownLanguageLimit = 3;
export const listeningStep = 7;

function readKnownLanguages(): Language[] {
  try {
    const saved: unknown = JSON.parse(browserStorage.getItem(knownLanguagesKey) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const valid = saved.filter((language) => languageOrder.includes(language));
    return [...new Set<Language>(valid)].slice(0, knownLanguageLimit);
  } catch {
    return [];
  }
}

function readOnboarding(): OnboardingState | null {
  try {
    const value = JSON.parse(browserStorage.getItem(onboardingKey) || "null");
    return value && typeof value === "object" ? (value as OnboardingState) : null;
  } catch {
    return null;
  }
}

function writeOnboarding(state: OnboardingState | null) {
  if (!state) browserStorage.removeItem(onboardingKey);
  else browserStorage.setItem(onboardingKey, JSON.stringify(state));
}
const lessonTitles = [
  "Say hello",
  "Name your stop",
  "Ask for the meter",
  "Ask the fare",
  "Ask for less",
  "Agree on the fare",
] as const;
const ridePrompts = [
  "The driver greets you.",
  "Where are you going?",
  "Ask to use the meter.",
  "Ask what the ride costs.",
  "The quote feels high.",
] as const;
const empty = {
  completed: [] as number[],
  punched: [] as number[],
  score: 0,
  pending: [] as number[],
  earnedAt: {} as Record<number, string>,
};

function readSavedProgress(
  key: string,
  limit: number,
  phraseCount: number,
): Partial<typeof empty> & { done?: number } {
  try {
    const saved = JSON.parse(browserStorage.getItem(key) || "{}");
    const ids = (value: unknown, count = phraseCount) =>
      Array.isArray(value)
        ? [...new Set<number>(value.filter((n) => Number.isInteger(n) && n >= 0 && n < count))]
        : [];
    const earnedAt: Record<number, string> = {};
    for (const [id, date] of Object.entries(saved.earnedAt ?? {})) {
      if (typeof date === "string" && Number.isFinite(Date.parse(date)))
        earnedAt[Number(id)] = date;
    }
    return {
      completed: Array.isArray(saved.completed) ? ids(saved.completed, limit) : undefined,
      done: Number.isInteger(saved.done) ? Math.min(limit, Math.max(0, saved.done)) : 0,
      pending: ids(saved.pending),
      punched: ids(saved.punched),
      score: Number.isFinite(saved.score) ? saved.score : 0,
      earnedAt,
    };
  } catch {
    return {};
  }
}

// Older saves counted a prefix of each road. The two roads can have different
// amounts of progress, so retain individual milestones when combining them.
function readProgress(base: string, chapter: Chapter): typeof empty {
  const saved = readSavedProgress(
    base + "-" + chapter,
    moduleCount(chapter),
    chapters[chapter].length + (chapter === "Getting around" ? lessonTitles.length : 0),
  );
  if (saved.completed) return { ...empty, ...saved };
  const completed = Array.from({ length: Math.min(saved.done ?? 0, chapters[chapter].length * 4 / 3) }, (_, i) => i);
  if (chapter !== "Getting around") return { ...empty, ...saved, completed };

  const ride = readSavedProgress(base, 7, lessonTitles.length);
  const oldRide = Array.from({ length: ride.done ?? 0 }, (_, i) =>
    i < 5 ? lessonModule(i) : rideStart + i - 5,
  );
  const shift = (ids: number[] = []) => ids.map((n) => n + lessonTitles.length);
  return {
    completed: [...oldRide, ...completed.map((n) => n + 8)],
    punched: [...(ride.punched ?? []), ...shift(saved.punched)],
    pending: [...(ride.pending ?? []), ...shift(saved.pending)],
    score: ride.score ?? 0,
    earnedAt: {},
  };
}

export type SoundEffect = "piece" | "correct" | "retry" | "reward" | "ride";

/** All Parley state and rules. No DOM here, so React Native can reuse it; see DESIGN.md. */
export function useParley(play: (effect: SoundEffect) => void) {
  const [screen, show] = useState<Screen>("home");
  const [settingsReturn, setSettingsReturn] = useState<Screen | null>(null);
  const [lang, setLang] = useState<Language>("bn");
  const [knownLanguages, setKnownLanguages] = useState<Language[]>([]);
  const availableRoutes = useMemo(() => {
    const routes = new Map<Target, Language>();
    for (const home of knownLanguages) {
      for (const city of suggestions[home]) {
        if (!knownLanguages.includes(city) && !routes.has(city)) routes.set(city, home);
      }
    }
    return routes;
  }, [knownLanguages]);
  const [appLanguage, setAppLanguage] = useState<AppLanguage>("en");
  const [target, setTarget] = useState<Target>("kn");
  const [progress, setProgress] = useState(empty);
  const [chapter, setChapter] = useState<Chapter>("Getting around");
  const [moduleId, setModuleId] = useState(0);
  const test = isTest(moduleId);
  const ride = isRide(chapter, moduleId);
  const travel = chapter === "Getting around";
  const [id, select] = useState(0);
  const [step, setStep] = useState(0);
  const [picked, pick] = useState<number | null>(null);
  const [error, feedback] = useState("");
  const [answer, type] = useState("");
  const [built, build] = useState<number[]>([]);
  const [fare, quote] = useState(250);
  const [missed, miss] = useState<number[]>([]);
  const [left, leave] = useState(false);
  const [variant, vary] = useState(0);
  const [hint, setHint] = useState(0);
  const [reviewId, setReviewId] = useState(0);
  const [confirmed, confirm] = useState(false);
  const [freshOnboarding, setFreshOnboarding] = useState(false);
  const [sampleStep, setSampleStep] = useState(0);
  const [studentName, setStudentName] = useState("");
  const [nameDone, setNameDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const review = step === 5 && screen === "lesson";
  const expected = test ? id + ((step + variant) % 3) : review ? reviewId : id;
  const bn = lang === "bn";
  const solo = ride && moduleId === rideStart + 1;
  const listening = screen === "lesson" && !test && step === listeningStep;
  const canSkipSpeech =
    (screen === "lesson" && (test ? step > 0 : step === 5 || step === 6)) ||
    (screen === "ride" && solo && step > 0);
  const ridePhrase = travel && id < 5;
  const route = cities[target];
  const place = solo ? route.rematch : route.place;
  const entries = useMemo(() => localizedRide(lang, target), [lang, target]);
  const recallLanguage: AppLanguage = appLanguage === target ? lang : appLanguage;
  const rideLessons = entries.map((entry) => {
    const meaning = (language: AppLanguage) =>
      (entry.meaning[language] ?? entry.meaning.en).replace(
        "{place}",
        route.place,
      );
    return {
      ...entry,
      meaning: meaning(appLanguage),
      bridge: (entry.bridge[appLanguage] ?? entry.bridge.en).replaceAll(
        "{place}",
        route.place,
      ),
      recall: meaning(recallLanguage),
    };
  });
  const t = (
    message: Parameters<typeof translate>[1],
    values?: Parameters<typeof translate>[2],
  ) => translate(appLanguage, message, values);
  const chapterEntries = useMemo(
    () => chapterStops(target, chapter),
    [target, chapter],
  );
  const topicLessons = chapterEntries.map((entry) => {
    const label = chapterMeaningLabel(entry.category);
    return {
      native: entry.phrase,
      roman: entry.roman,
      meaning: entry.meaning?.[appLanguage] ?? entry.meaning?.en ?? t(label),
      recall:
        entry.meaning?.[recallLanguage] ??
        entry.meaning?.en ??
        translate(recallLanguage, label),
      bridge: entry.note[appLanguage] ?? entry.note.en,
      alternatives: [] as string[],
    };
  });
  const lessons = travel
    ? [...rideLessons.slice(0, lessonTitles.length), ...topicLessons]
    : topicLessons;
  const phrases = (screen === "ride" ? rideLessons : lessons).map((a) =>
    solo && screen === "ride"
      ? {
          ...a,
          roman: a.roman.replace(route.place, place),
          native: a.native.replace(route.script, route.replacement),
          meaning: a.meaning.replace(route.place, place),
          recall: a.recall.replace(route.place, place),
        }
      : a,
  );
  const p = phrases[id];
  const titles = Array.from({ length: moduleCount(chapter) }, (_, i) => {
    if (isRide(chapter, i))
      return t(i === rideStart ? "Take the ride" : "Ride on your own");
    return isTest(i)
      ? t("Test {number}", { number: (i + 1) / 4 })
      : travel && lessonIndex(i) < lessonTitles.length
        ? t(lessonTitles[lessonIndex(i)])
        : lessons[lessonIndex(i)].meaning;
  });
  const next = titles.findIndex((_, i) => !progress.completed.includes(i));
  const earned = lessons.flatMap((_, i) =>
    progress.completed.includes(lessonModule(i)) ? [i] : [],
  );
  const prompts = ridePrompts.map((prompt) => t(prompt));
  const samplePhrase = {
    native: route.morning.native,
    roman: route.morning.roman,
    alternatives: [] as string[],
  };
  const sampleOptions = [
    t("Good morning"),
    t("Thank you"),
    t("See you again"),
  ];
  const appOptions: AppLanguage[] = freshOnboarding
    ? appLanguages
    : bn
    ? ["hi", "bn", "en"]
    : lang === "hi"
      ? ["hi", "en"]
      : ["hi", lang, "en"];
  const routeKey = "parley-" + routeKeyFor(lang, target);
  function load(l: Language, target: Target, selected?: Chapter) {
    const base = "parley-" + routeKeyFor(l, target);
    const saved = browserStorage.getItem(base + "-active");
    const topic =
      selected !== undefined
        ? selected
        : saved && Object.hasOwn(chapters, saved)
          ? (saved as Chapter)
          : "Getting around";
    setTarget(target);
    setLang(l);
    setChapter(topic);
    setModuleId(0);
    select(0);
    setStep(0);
    setProgress(readProgress(base, topic));
  }
  function selectChapter(topic: Chapter) {
    browserStorage.setItem(routeKey + "-active", topic);
    load(lang, target, topic);
    show("path");
  }
  function chapterDone(topic: Chapter) {
    return readProgress(routeKey, topic).completed.length;
  }
  useEffect(() => {
    const savedPreference = browserStorage.getItem("parley-app-language");
    const preference =
      savedPreference && appLanguages.includes(savedPreference as AppLanguage)
        ? (savedPreference as AppLanguage)
        : null;
    const onboarding = readOnboarding();
    const known = readKnownLanguages();
    setKnownLanguages(known);
    if (preference) setAppLanguage(preference);
    if (onboarding?.stage === "home") {
      setFreshOnboarding(true);
      return;
    }
    if (onboarding) {
      const home =
        onboarding.home && Object.hasOwn(cities, onboarding.home)
          ? onboarding.home
          : null;
      if (home) {
        setLang(home);
        if (!known.length) setKnownLanguages([home]);
        if (onboarding.stage === "interface" || onboarding.stage === "city") {
          setFreshOnboarding(true);
          show("city");
          return;
        }
        if (
          onboarding.target &&
          suggestions[home]?.includes(onboarding.target) &&
          (onboarding.stage === "sample" || onboarding.stage === "name")
        ) {
          load(home, onboarding.target);
          setFreshOnboarding(true);
          setSampleStep(
            onboarding.sampleStep === 1 || onboarding.sampleStep === 2
              ? onboarding.sampleStep
              : 0,
          );
          setStudentName(typeof onboarding.name === "string" ? onboarding.name : "");
          setNameDone(Boolean(onboarding.nameDone));
          show(onboarding.stage);
          return;
        }
      }
    }
    const saved = parseRoute(browserStorage.getItem("parley"));
    if (saved) {
      setFreshOnboarding(false);
      if (!known.length) setKnownLanguages([saved.home]);
      load(saved.home, saved.target);
      show("path");
      return;
    }
    setFreshOnboarding(true);
  }, []);
  function save(data: typeof empty) {
    setProgress(data);
    browserStorage.setItem(routeKey + "-" + chapter, JSON.stringify(data));
  }
  function reset() {
    pick(null);
    setHint(0);
    feedback("");
    type("");
    build([]);
  }
  function settle(next: () => void, finished = false) {
    play(finished ? "reward" : "correct");
    feedback("");
    confirm(true);
    timer.current = setTimeout(() => {
      confirm(false);
      next();
    }, motion.confirm);
  }
  function start(index: number) {
    const driving = isRide(chapter, index);
    play(driving ? "ride" : "piece");
    const n = driving ? 0 : lessonIndex(index);
    setModuleId(index);
    vary(Math.floor(Math.random() * 6));
    select(n);
    setReviewId(reviewPhrase(progress.pending, n));
    setStep(0);
    reset();
    miss([]);
    leave(false);
    quote(index === rideStart + 1 ? 210 : 250);
    show(driving ? "ride" : "lesson");
  }
  /** Save completion before showing the result, even if the learner leaves during feedback. */
  function record(walk = false, firstTryMisses = missed) {
    save({
      ...progress,
      completed: progress.completed.includes(moduleId)
        ? progress.completed
        : [...progress.completed, moduleId],
      earnedAt:
        screen === "lesson" && !test && !progress.completed.includes(moduleId)
          ? { ...progress.earnedAt, [id]: new Date().toISOString() }
          : progress.earnedAt,
      score: solo
        ? Math.max(progress.score, firstTries(firstTryMisses, walk, step))
        : progress.score,
    });
  }
  function advance() {
    if (
      review &&
      !missed.includes(step) &&
      progress.pending.includes(reviewId)
    ) {
      save({
        ...progress,
        pending: recordReview(progress.pending, reviewId, false),
      });
    }
    reset();
    setStep(step + 1);
  }
  function rememberMistake() {
    play("retry");
    if (missed.includes(step)) return;
    miss([...missed, step]);
    if (screen === "lesson" && !test) {
      save({
        ...progress,
        pending: recordReview(progress.pending, expected, true),
      });
    }
  }
  function wrong(close = false) {
    const retry = t("Try again") + ". ";
    const closeHint = close ? t("So close! Check your spelling.") + " " : "";
    if (test) feedback(closeHint + t("Try again"));
    else if (screen === "ride")
      feedback(closeHint + retry + (solo ? "" : phrases[Math.min(step, 5)].meaning));
    else if (!test && step === 3)
      feedback(retry + t("Next piece") + ": " + chunks[built.length]);
    else {
      const word = phrases[expected].roman;
      feedback(
        closeHint +
          retry +
          (hint ? word : t("Starts with") + " “" + word.slice(0, 2) + "…”"),
      );
      setHint(1);
    }
    rememberMistake();
  }
  function turn(choice: number, close = false) {
    const result = respond(step, choice, fare, solo ? 170 : 210);
    if (result.step === step) {
      pick(choice);
      wrong(close);
      return false;
    }
    if (choice === -1) {
      play("piece");
      reset();
      leave(true);
      record(true);
      return show("reward");
    }
    pick(choice);
    if (result.step === 6) record();
    settle(() => {
      reset();
      quote(result.fare);
      if (result.step === 6) show("reward");
      else setStep(result.step);
    }, result.step === 6);
    return true;
  }
  function submit(value = answer, spoken = false) {
    const given = value.trim();
    if (confirmed || !given) return;
    const matches = spoken ? matchesSpeech : matchesAnswer;
    const close =
      !spoken &&
      (screen === "ride"
        ? phrases.some((phrase) => isCloseAnswer(given, phrase))
        : isCloseAnswer(given, phrases[expected]));
    if (screen === "ride") {
      const found = phrases.findIndex((phrase) => matches(given, phrase));
      return turn(found < 0 ? 99 : found, close);
    } else if (matches(given, phrases[expected])) {
      if (test) {
        if (step === 2) record();
        settle(() => {
          reset();
          if (step === 2) show("reward");
          else setStep(step + 1);
        }, step === 2);
      } else {
        settle(advance);
      }
      return true;
    } else {
      wrong(close);
      return false;
    }
  }
  function edit(value: string) {
    type(value);
    feedback("");
  }
  function chooseMeaning(i: number) {
    pick(i);
    if (i === id) return settle(advance);
    rememberMistake();
    feedback(
      t("Try again") + ". " + phrases[i].roman + " = " + phrases[i].meaning,
    );
  }
  function chooseListening(i: number) {
    if (confirmed) return;
    pick(i);
    if (i !== id) {
      rememberMistake();
      feedback(t("Try again"));
      return;
    }
    record();
    settle(() => {
      reset();
      show("reward");
    }, true);
  }
  function skipExercise() {
    if (confirmed || (!listening && !canSkipSpeech)) return;
    reset();

    // Solo rides report five scored turns. The final deal shares the fare turn.
    const scoreStep = solo ? Math.min(step, 4) : step;
    const nextMisses = missed.includes(scoreStep) ? missed : [...missed, scoreStep];
    miss(nextMisses);
    if (listening || (test && step === 2) || (solo && step === 5)) {
      record(false, nextMisses);
      show("reward");
    } else {
      // Keep an unanswered review phrase pending for a future lesson.
      setStep(step + 1);
    }
  }
  function choosePiece(i: number) {
    if (pieces[i] !== chunks[built.length]) {
      pick(i);
      wrong();
    } else {
      feedback("");
      build([...built, i]);
      if (built.length === chunks.length - 1) settle(advance);
      else play("piece");
    }
  }
  function toggleKnownLanguage(language: Language) {
    const selected = knownLanguages.includes(language);
    if (!selected && knownLanguages.length >= knownLanguageLimit) return;
    const next = selected
      ? knownLanguages.filter((known) => known !== language)
      : [...knownLanguages, language];
    setKnownLanguages(next);
    if (freshOnboarding) browserStorage.setItem(knownLanguagesKey, JSON.stringify(next));
  }
  function continueToRoutes() {
    if (!knownLanguages.length) return;
    if (freshOnboarding) writeOnboarding({ stage: "city", home: knownLanguages[0] });
    show("city");
  }
  function chooseAppLanguage(language: AppLanguage) {
    setAppLanguage(language);
    browserStorage.setItem("parley-app-language", language);
    if (freshOnboarding) show("home");
    else closeSettings();
  }
  function chooseCity(city: Target) {
    const home = availableRoutes.get(city);
    if (!home) return;
    setSettingsReturn(null);
    load(home, city);
    browserStorage.setItem(knownLanguagesKey, JSON.stringify(knownLanguages));
    browserStorage.setItem("parley", routeKeyFor(home, city));
    if (freshOnboarding) {
      reset();
      setSampleStep(0);
      setStudentName("");
      setNameDone(false);
      writeOnboarding({
        stage: "sample",
        home,
        target: city,
        sampleStep: 0,
      });
      show("sample");
      return;
    }
    show("path");
  }
  function sampleContinue() {
    if (sampleStep !== 0) return;
    play("piece");
    reset();
    setSampleStep(1);
    writeOnboarding({
      stage: "sample",
      home: lang,
      target,
      sampleStep: 1,
    });
  }
  function sampleChooseMeaning(i: number) {
    if (confirmed) return;
    pick(i);
    if (i !== 0) {
      play("retry");
      feedback(t("Try again"));
      return;
    }
    play("correct");
    confirm(true);
    timer.current = setTimeout(() => {
      confirm(false);
      reset();
      setSampleStep(2);
      writeOnboarding({
        stage: "sample",
        home: lang,
        target,
        sampleStep: 2,
      });
    }, motion.confirm);
  }
  function sampleSubmit() {
    if (confirmed) return;
    if (!matchesAnswer(answer, samplePhrase)) {
      play("retry");
      feedback(
        (isCloseAnswer(answer, samplePhrase)
          ? t("So close! Check your spelling.") + " "
          : "") + t("Try again"),
      );
      return;
    }
    play("reward");
    confirm(true);
    writeOnboarding({
      stage: "name",
      home: lang,
      target,
      sampleStep: 2,
      name: "",
      nameDone: false,
    });
    timer.current = setTimeout(() => {
      confirm(false);
      reset();
      setStudentName("");
      setNameDone(false);
      show("name");
    }, motion.confirm);
  }
  function editName(value: string) {
    setStudentName(value);
    if (nameDone) setNameDone(false);
    writeOnboarding({
      stage: "name",
      home: lang,
      target,
      sampleStep: 2,
      name: value,
      nameDone: false,
    });
  }
  function markNameSpoken(value: string) {
    const clean = value
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 50);
    if (!clean) return;
    setStudentName(clean);
    setNameDone(true);
    browserStorage.setItem(nameKey, clean);
    writeOnboarding({
      stage: "name",
      home: lang,
      target,
      sampleStep: 2,
      name: clean,
      nameDone: true,
    });
  }
  function finishOnboarding(skipName = false) {
    if (skipName) setStudentName("");
    browserStorage.setItem(
      "parley-profile",
      JSON.stringify({
        name: skipName ? "" : studentName,
        home: lang,
        appLanguage,
        target,
        sample: route.morning.native,
        sampleCompletedAt: new Date().toISOString(),
      }),
    );
    browserStorage.setItem("parley-app-language", appLanguage);
    writeOnboarding(null);
    setFreshOnboarding(false);
    reset();
    show("path");
  }
  function changeRoute() {
    setSettingsReturn(screen);
    show("home");
  }
  function changeAppLanguage() {
    if (screen === "profile") setSettingsReturn("profile");
    show("interface");
  }
  function goBack() {
    clearTimeout(timer.current);
    confirm(false);
    if (screen === "name") {
      reset();
      setNameDone(false);
      setSampleStep(2);
      writeOnboarding({
        stage: "sample",
        home: lang,
        target,
        sampleStep: 2,
      });
      show("sample");
    } else if (screen === "sample") {
      reset();
      setSampleStep(0);
      writeOnboarding({ stage: "city", home: lang });
      show("city");
    } else if (screen === "city") {
      if (freshOnboarding) writeOnboarding({ stage: "home" });
      show("home");
    } else if (screen === "interface") {
      if (settingsReturn === "profile") closeSettings();
      else show("home");
    } else {
      closeSettings();
    }
  }
  function closeSettings() {
    if (settingsReturn) {
      const saved = readKnownLanguages();
      setKnownLanguages(saved.length ? saved : [lang]);
    }
    show(settingsReturn ?? "path");
    setSettingsReturn(null);
  }
  function punch(n: number) {
    play("piece");
    save({ ...progress, punched: [...progress.punched, n] });
  }
  const words = p.roman.split(" ");
  const chunks = !ridePhrase
    ? words.length > 1
      ? words
      : [
          p.roman.slice(0, Math.ceil(p.roman.length / 2)),
          p.roman.slice(Math.ceil(p.roman.length / 2)),
        ]
    : id === 0 && target === "hi"
      ? ["Nama", "ste"]
      : id === 0 && target === "bn"
        ? ["Nomo", "shkar"]
        : id === 0 && target === "kn"
          ? ["Nama", "skara"]
          : id === 3 && target === "kn"
            ? ["Esh", "tu?"]
            : p.roman.split(/(?=-)| /);
  const extra = [phrases[0].roman, phrases[3].roman, phrases[5].roman].find(
    (option) => !chunks.includes(option) && option !== phrases[id].roman,
  );
  const pieces = extra ? [...chunks, extra] : chunks;
  const pool = ridePhrase ? 5 : lessons.length;
  const choices = [id, (id + 1) % pool, (id + 3) % pool];
  const listeningChoices = [id];
  if (listening) {
    const seen = new Set([normalizePhrase(p.native)]);
    for (const index of [...choices.slice(1), ...lessons.keys()]) {
      const text = normalizePhrase(lessons[index].native);
      if (seen.has(text)) continue;
      seen.add(text);
      listeningChoices.push(index);
      if (listeningChoices.length === 3) break;
    }
  }
  function order(list: number[]) {
    const offset =
      screen === "lesson" && step === 3
        ? 1 + (variant % (list.length - 1))
        : (variant + id + step) % list.length;
    return [...list.slice(offset), ...list.slice(0, offset)];
  }
  const active = screen === "lesson" || screen === "ride";
  const reaction = error
    ? "retry"
    : confirmed
      ? "good"
      : built.length
        ? "building"
        : step >= 3 || (screen === "ride" && step > 0)
          ? "good"
          : "ready";
  const saving = (solo ? 210 : 250) - fare;
  const reply =
    screen === "ride"
      ? [
          "",
          t("Hello!"),
          t("Hop in!"),
          t("Meter on."),
          t("Here’s my quote."),
          t("₹{amount} off!", { amount: saving }),
        ][step]
      : [
          "",
          "",
          "",
          t("You got it!"),
          t("Well put!"),
          t("Nice work!"),
          t("Your turn!"),
        ][step];
  return {
    active,
    answer,
    appLanguage,
    appOptions,
    built,
    changeAppLanguage,
    changeRoute,
    settingsReturn,
    chooseAppLanguage,
    chooseCity,
    availableRoutes,
    continueToRoutes,
    knownLanguages,
    toggleKnownLanguage,
    chooseListening,
    chooseMeaning,
    listening,
    listeningChoices,
    skipExercise,
    choosePiece,
    choices,
    chunks,
    confirmed,
    edit,
    editName,
    freshOnboarding,
    error,
    expected,
    finishOnboarding,
    markNameSpoken,
    nameDone,
    sampleChooseMeaning,
    sampleContinue,
    sampleOptions,
    samplePhrase,
    sampleStep,
    sampleSubmit,
    studentName,
    chapterEntry: chapterEntries[id - (travel ? lessonTitles.length : 0)],
    objection: rideLessons[6],
    rideLessons,
    ride,
    ridePhrase,
    next,
    chapter,
    chapterDone,
    selectChapter,
    moduleId,
    test,
    testScore: 3 - missed.length,
    earned,
    fare,
    firstTry: firstTries(missed, left, step),
    goBack,
    id,
    lang,
    left,
    lessons,
    recallLanguage,
    order,
    phrases,
    picked,
    pieces,
    place,
    progress,
    prompts,
    punch,
    reaction,
    reply,
    review,
    reviewId,
    route,
    saving,
    screen,
    show,
    solo,
    start,
    step,
    submit,
    t,
    target,
    titles,
    turn,
    advance,
  };
}
