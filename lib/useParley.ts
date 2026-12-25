import { useEffect, useRef, useState } from "react";
import course from "../content/course.json";
import delhi from "../content/delhi.json";
import kolkata from "../content/kolkata.json";
import { motion } from "../brand/tokens";
import { respond, firstTries } from "./ride";
import { matchesAnswer, recordReview, reviewPhrase } from "./learning";
import { translate, type AppLanguage } from "../content/ui";
import { cityPhrases } from "../content/beyond-the-ride";

export type Language = "bn" | "hi";
export const cities = {
  kn: {
    city: "Bengaluru",
    label: "ಕನ್ನಡ",
    code: "BLR",
    place: "MG Road",
    rematch: "Brigade Road",
    script: "ಎಂ ಜಿ ರೋಡ್",
    replacement: "ಬ್ರಿಗೇಡ್ ರೋಡ್",
  },
  hi: {
    city: "Delhi",
    label: "हिन्दी",
    code: "DEL",
    place: "Saket",
    rematch: "Rohini",
    script: "साकेत",
    replacement: "रोहिणी",
  },
  bn: {
    city: "Kolkata",
    label: "বাংলা",
    code: "CCU",
    place: "Park Street",
    rematch: "Gariahat",
    script: "পার্ক স্ট্রিট",
    replacement: "গড়িয়াহাট",
  },
};
export type Target = keyof typeof cities;
const key = (home: Language, target: Target) =>
  target === "kn" ? home : home + "-" + target;
export type Screen =
  | "home"
  | "interface"
  | "city"
  | "path"
  | "lesson"
  | "ride"
  | "reward"
  | "book"
  | "culture";
const lessonTitles = [
  "Say hello",
  "Name your stop",
  "Ask for the meter",
  "Ask the fare",
  "Ask for less",
  "Take the ride",
  "Ride on your own",
] as const;
const ridePrompts = [
  "The driver greets you.",
  "Where are you going?",
  "Ask to use the meter.",
  "Ask what the ride costs.",
  "The quote feels high.",
] as const;
const empty = {
  done: 0,
  punched: [] as number[],
  score: 0,
  pending: [] as number[],
  explored: [] as string[],
};

/** All Parley state and rules. No DOM here, so React Native can reuse it; see DESIGN.md. */
export function useParley() {
  const [screen, show] = useState<Screen>("home");
  const [lang, setLang] = useState<Language>("bn");
  const [appLanguage, setAppLanguage] = useState<AppLanguage>("en");
  const [editingLanguage, setEditingLanguage] = useState(false);
  const [target, setTarget] = useState<Target>("kn");
  const [progress, setProgress] = useState(empty);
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
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const review = step === 5 && screen === "lesson";
  const expected = review ? reviewId : id;
  const bn = lang === "bn";
  const solo = id === 6;
  const route = cities[target];
  const place = solo ? route.rematch : route.place;
  const entries =
    target === "hi"
      ? delhi
      : target === "bn"
        ? kolkata
        : course.map((entry) => ({ ...entry, bridge: entry.bridge[lang] }));
  const lessons = entries.map((entry) => ({
    ...entry,
    meaning: entry.meaning[appLanguage].replace("{place}", route.place),
    bridge: entry.bridge[appLanguage],
  }));
  const phrases = lessons.map((a) =>
    solo && screen === "ride"
      ? {
          ...a,
          roman: a.roman.replace(route.place, place),
          native: a.native.replace(route.script, route.replacement),
          meaning: a.meaning.replace(route.place, place),
        }
      : a,
  );
  const p = phrases[id];
  const t = (
    message: Parameters<typeof translate>[1],
    values?: Parameters<typeof translate>[2],
  ) => translate(appLanguage, message, values);
  const titles = lessonTitles.map((title) => t(title));
  const prompts = ridePrompts.map((prompt) => t(prompt));
  const appOptions: AppLanguage[] = bn ? ["hi", "bn", "en"] : ["hi", "en"];
  function load(l: Language, t: Target) {
    setTarget(t);
    setLang(l);
    setProgress({
      ...empty,
      ...JSON.parse(localStorage.getItem("parley-" + key(l, t)) || "null"),
    });
  }
  useEffect(() => {
    const preference = localStorage.getItem("parley-app-language");
    if (preference === "en" || preference === "bn" || preference === "hi")
      setAppLanguage(preference);
    const l = localStorage.getItem("parley");
    if (l === "bn" || l === "hi" || l === "bn-hi" || l === "hi-bn") {
      load(
        l.startsWith("bn") ? "bn" : "hi",
        l === "bn-hi" ? "hi" : l === "hi-bn" ? "bn" : "kn",
      );
      show("path");
    }
  }, []);
  function save(data: typeof empty) {
    setProgress(data);
    localStorage.setItem("parley-" + key(lang, target), JSON.stringify(data));
  }
  function reset() {
    pick(null);
    setHint(0);
    feedback("");
    type("");
    build([]);
  }
  /** Show the right answer for a beat, then move on. */
  function settle(next: () => void) {
    feedback("");
    confirm(true);
    timer.current = setTimeout(() => {
      confirm(false);
      next();
    }, motion.confirm);
  }
  function start(n: number) {
    vary(Math.floor(Math.random() * 6));
    select(n);
    setReviewId(reviewPhrase(progress.pending, n));
    setStep(0);
    reset();
    miss([]);
    leave(false);
    quote(n === 6 ? 210 : 250);
    show(n < 5 ? "lesson" : "ride");
  }
  /** Saved as soon as the last answer is right, so leaving mid-animation loses nothing. */
  function record(walk = false) {
    save({
      ...progress,
      done: Math.max(progress.done, id + 1),
      score: solo
        ? Math.max(progress.score, firstTries(missed, walk, step))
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
    if (step === 6) show("reward");
    else setStep(step + 1);
  }
  function rememberMistake() {
    if (missed.includes(step)) return;
    miss([...missed, step]);
    if (screen === "lesson") {
      save({
        ...progress,
        pending: recordReview(progress.pending, expected, true),
      });
    }
  }
  function wrong() {
    const retry = t("Try again") + ". ";
    if (screen === "ride")
      feedback(retry + (solo ? "" : phrases[Math.min(step, 5)].meaning));
    else if (step === 3)
      feedback(retry + t("Next piece") + ": " + chunks[built.length]);
    else {
      const word = phrases[expected].roman;
      feedback(
        retry +
          (hint ? word : t("Starts with") + " “" + word.slice(0, 2) + "…”"),
      );
      setHint(1);
    }
    rememberMistake();
  }
  function turn(choice: number) {
    const result = respond(step, choice, fare, solo ? 170 : 210);
    if (result.step === step) {
      pick(choice);
      return wrong();
    }
    if (choice === -1) {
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
    });
  }
  function submit() {
    if (confirmed) return;
    if (screen === "ride") {
      const found = phrases.findIndex((phrase) =>
        matchesAnswer(answer, phrase),
      );
      turn(found < 0 ? 99 : found);
    } else if (matchesAnswer(answer, phrases[expected])) {
      if (step === 6) record();
      settle(advance);
    } else wrong();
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
  function choosePiece(i: number) {
    if (i !== built.length) {
      pick(i);
      wrong();
    } else {
      feedback("");
      build([...built, i]);
      if (i === chunks.length - 1) settle(advance);
    }
  }
  function chooseHome(language: Language) {
    setLang(language);
    setEditingLanguage(false);
    show("interface");
  }
  function chooseAppLanguage(language: AppLanguage) {
    setAppLanguage(language);
    localStorage.setItem("parley-app-language", language);
    show(editingLanguage ? "path" : "city");
    setEditingLanguage(false);
  }
  function chooseCity(city: Target) {
    load(lang, city);
    localStorage.setItem("parley", key(lang, city));
    show("path");
  }
  function changeAppLanguage() {
    setEditingLanguage(true);
    show("interface");
  }
  function goBack() {
    clearTimeout(timer.current);
    confirm(false);
    if (screen === "city") show("interface");
    else if (screen === "interface" && !editingLanguage) show("home");
    else {
      setEditingLanguage(false);
      show("path");
    }
  }
  function punch(n: number) {
    save({ ...progress, punched: [...progress.punched, n] });
  }
  function explore(category: string) {
    if (!progress.explored.includes(category))
      save({ ...progress, explored: [...progress.explored, category] });
  }
  const chunks =
    id === 0 && target === "hi"
      ? ["Nama", "ste"]
      : id === 0 && target === "bn"
        ? ["Nomo", "shkar"]
        : id === 0
          ? ["Nama", "skara"]
          : id === 3 && target === "kn"
            ? ["Esh", "tu?"]
            : p.roman.split(/(?=-)| /);
  const extra = [phrases[0].roman, phrases[3].roman, phrases[5].roman].find(
    (option) => option !== phrases[id].roman,
  );
  const pieces = extra ? [...chunks, extra] : chunks;
  const choices = [id, (id + 1) % 5, (id + 3) % 5];
  function order(list: number[]) {
    const offset =
      screen === "lesson" && step === 3
        ? 1 + (variant % (list.length - 1))
        : (variant + id + step) % list.length;
    return [...list.slice(offset), ...list.slice(0, offset)];
  }
  const extraStops = cityPhrases[target];
  const nextExtraStop = extraStops.find(
    ({ category }) => !progress.explored.includes(category),
  )?.category;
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
    chooseAppLanguage,
    chooseCity,
    chooseHome,
    chooseMeaning,
    choosePiece,
    choices,
    chunks,
    confirmed,
    edit,
    editingLanguage,
    error,
    expected,
    explore,
    extraStops,
    fare,
    firstTry: firstTries(missed, left, step),
    goBack,
    id,
    lang,
    left,
    lessons,
    nextExtraStop,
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
