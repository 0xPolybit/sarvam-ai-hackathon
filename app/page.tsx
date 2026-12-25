"use client";

import { useEffect, useState } from "react";
import course from "../content/course.json";
import delhi from "../content/delhi.json";
import kolkata from "../content/kolkata.json";
import { respond, firstTries } from "../lib/ride";
import { matchesAnswer, recordReview, reviewPhrase } from "../lib/learning";
import { appLanguageNames, translate, type AppLanguage } from "../content/ui";
import { cityPhrases } from "../content/beyond-the-ride";
import City from "./City";
import Auto from "./Auto";

type Language = "bn" | "hi";
const cities = {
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
type Target = keyof typeof cities;
const key = (home: Language, target: Target) =>
  target === "kn" ? home : home + "-" + target;
type Screen =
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

export default function Page() {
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
  const review = step === 5 && screen === "lesson";
  const expected = review ? reviewId : id;
  useEffect(() => {
    if (!(document.activeElement instanceof HTMLInputElement))
      window.scrollTo(0, 0);
  }, [screen, step, id]);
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
  const next = t("Continue");
  const back = t("Back to lessons");
  const appOptions: AppLanguage[] = bn ? ["hi", "bn", "en"] : ["hi", "en"];
  useEffect(() => {
    document.documentElement.lang = appLanguage;
  }, [appLanguage]);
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
  function finish(walk = false) {
    leave(walk);
    save({
      ...progress,
      done: Math.max(progress.done, id + 1),
      score: solo
        ? Math.max(progress.score, firstTries(missed, walk, step))
        : progress.score,
    });
    show("reward");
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
    if (step === 6) finish();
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
    reset();
    quote(result.fare);
    if (result.step === 6) finish(choice === -1);
    else setStep(result.step);
  }
  function input(ride = false) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ride) {
            const found = phrases.findIndex((phrase) =>
              matchesAnswer(answer, phrase),
            );
            turn(found < 0 ? 99 : found);
          } else if (matchesAnswer(answer, phrases[expected])) advance();
          else wrong();
        }}
      >
        <input
          aria-invalid={!!error}
          aria-label={t("Answer") + " · " + route.label}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={answer}
          onChange={(e) => {
            type(e.target.value);
            feedback("");
          }}
          placeholder={t("Latin letters or") + " " + route.label}
        />
        <button className="primary" disabled={!answer.trim()}>
          {t("Check answer")} →
        </button>
      </form>
    );
  }
  function card(n: number) {
    const item = phrases[n];
    return (
      <article key={n} className="ticket">
        <small>
          <span>{route.city}</span>{" "}
          <span>
            {route.code} / 0{n + 1}
          </span>
        </small>
        <h2 lang={target}>{item.native}</h2>
        <strong>{item.roman}</strong>
        <p lang={appLanguage}>{item.meaning}</p>
        {progress.done > n &&
          (screen === "book" || screen === "reward") &&
          (progress.punched.includes(n) ? (
            <b>{t("Used in {city}", { city: route.city })}</b>
          ) : (
            <button
              onClick={() =>
                save({ ...progress, punched: [...progress.punched, n] })
              }
            >
              {t("I used this today")}
            </button>
          ))}
      </article>
    );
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
  const setup =
    screen === "home" || screen === "interface" || screen === "city";
  const active = screen === "lesson" || screen === "ride";
  const reaction = error
    ? "retry"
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
  const scene = (
    <div className="journey">
      <Auto
        city={setup ? (screen === "home" ? "kn" : lang) : target}
        reaction={active ? reaction : ""}
        beat={step + built.length}
      />
      {active && (error || built.length > 0 || reply) && (
        <span key={reaction + step + built.length} className="speech">
          {error
            ? t("Try again")
            : built.length
              ? built.length + " / " + chunks.length
              : reply}
        </span>
      )}
    </div>
  );
  return (
    <main
      className={screen === "interface" ? "city" : screen}
      data-reaction={active ? reaction : undefined}
      data-city={setup ? (screen === "home" ? "kn" : lang) : target}
    >
      <header>
        <strong>
          <span className="brand-mark" aria-hidden="true" />
          parley
        </strong>
        {screen === "path" ? (
          <button onClick={() => show("home")}>
            {cities[lang].label} → {route.label} ⇄
          </button>
        ) : (
          screen !== "home" && (
            <button
              onClick={() => {
                if (screen === "city") show("interface");
                else if (screen === "interface" && !editingLanguage)
                  show("home");
                else {
                  setEditingLanguage(false);
                  show("path");
                }
              }}
            >
              ← {setup ? t("Back") : back}
            </button>
          )
        )}
      </header>
      <section key={screen + id}>
        {active && (
          <div
            role="progressbar"
            aria-label={t("Practice progress")}
            aria-valuemin={0}
            aria-valuemax={screen === "lesson" ? 7 : 6}
            aria-valuenow={step + 1}
            className="track"
          >
            <span
              style={{
                transform:
                  "scaleX(" + (step + 1) / (screen === "lesson" ? 7 : 6) + ")",
              }}
            />
          </div>
        )}
        {active && scene}
        {setup && (
          <>
            <aside>
              {scene}
              <p>{t("Learn the words for your next ride.")}</p>
            </aside>
            <div className="stack">
              {!editingLanguage && (
                <small>
                  {t(
                    screen === "home"
                      ? "Your language"
                      : screen === "interface"
                        ? "App language"
                        : "Your destination",
                  )}{" "}
                  ·{" "}
                  {t("{step} of {total}", {
                    step:
                      screen === "home" ? 1 : screen === "interface" ? 2 : 3,
                    total: 3,
                  })}
                </small>
              )}
              <h1>
                {t(
                  screen === "home"
                    ? "What do you speak?"
                    : screen === "interface"
                      ? "Which language should the app use?"
                      : "Where do you want to go?",
                )}
              </h1>
              <p>
                {t(
                  screen === "home"
                    ? "We’ll use it to teach you a new language."
                    : screen === "interface"
                      ? "Choose a language for buttons and instructions."
                      : "Choose where you want to practise.",
                )}
              </p>
              {screen === "interface"
                ? appOptions.map((language) => (
                    <button
                      className="choice"
                      key={language}
                      onClick={() => {
                        setAppLanguage(language);
                        localStorage.setItem("parley-app-language", language);
                        show(editingLanguage ? "path" : "city");
                        setEditingLanguage(false);
                      }}
                    >
                      <span lang={language}>{appLanguageNames[language]}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))
                : (screen === "home"
                    ? (["bn", "hi"] as const)
                    : (["kn", bn ? "hi" : "bn"] as const)
                  ).map((t) => (
                    <button
                      className="choice"
                      key={t}
                      onClick={() => {
                        if (screen === "home" && t !== "kn") {
                          setLang(t);
                          setEditingLanguage(false);
                          show("interface");
                          return;
                        }
                        load(lang, t);
                        localStorage.setItem("parley", key(lang, t));
                        show("path");
                      }}
                    >
                      <City code={t} />
                      <span>
                        {cities[t].city} · {cities[t].label}
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
            </div>
          </>
        )}
        {screen === "path" && (
          <>
            <aside className="stack">
              {scene}
              <small>
                {t("Unit 1")} · {route.city} · {route.label}
              </small>
              <h1>
                {t(
                  target === "bn"
                    ? "Your first taxi ride"
                    : "Your first auto ride",
                )}
              </h1>
              <p>
                {t("Get to {place} using {language}.", {
                  place: route.place,
                  language: t(
                    target === "kn"
                      ? "Kannada"
                      : target === "bn"
                        ? "Bengali"
                        : "Hindi",
                  ),
                })}
              </p>
              {progress.done === 7 && (
                <article>
                  {t("On my own")} ·{" "}
                  {t("Best {score}/5", { score: progress.score })}
                </article>
              )}
              <button
                className="primary"
                onClick={() => start(Math.min(progress.done, 6))}
              >
                {progress.done === 7
                  ? t("Replay")
                  : progress.done
                    ? t("Continue")
                    : t("Start")}{" "}
                · {titles[Math.min(progress.done, 6)]} →
              </button>
              <button className="link" onClick={() => show("culture")}>
                {t("Beyond the ride")} →
              </button>
              <button className="link" onClick={() => show("book")}>
                {t("My tickets")} · {Math.min(progress.done, 5)}/5
              </button>
              <button
                className="link"
                onClick={() => {
                  setEditingLanguage(true);
                  show("interface");
                }}
              >
                {t("Change app language")} ·{" "}
                <span lang={appLanguage}>{appLanguageNames[appLanguage]}</span>
              </button>
            </aside>
            <div className="stack stops">
              <h2>
                {t("Your route")}{" "}
                <span>
                  {t("{count} of 7 complete", { count: progress.done })}
                </span>
              </h2>
              {titles.map((title, i) => (
                <button
                  className="row"
                  aria-current={i === progress.done ? "step" : undefined}
                  key={title}
                  disabled={i > progress.done}
                  onClick={() => start(i)}
                >
                  <b className="stop-marker">
                    {i < progress.done ? (
                      <svg
                        width="16"
                        height="12"
                        viewBox="0 0 16 12"
                        aria-label={t("Completed")}
                      >
                        <path
                          d="m1 6 5 5 9-10"
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="none"
                        />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </b>
                  <span>
                    {title}
                    {i < Math.min(progress.done, 5) && (
                      <em>{lessons[i].roman}</em>
                    )}
                  </span>
                  {i > progress.done ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="1.6"
                      aria-label={t("Locked")}
                    >
                      <rect x="4" y="9" width="12" height="9" rx="3" />
                      <path d="M6 9V6a4 4 0 0 1 8 0v3" />
                    </svg>
                  ) : (
                    <span aria-hidden="true">→</span>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
        {screen === "lesson" && (
          <>
            <small>
              {titles[id]} ·{" "}
              {t("{step} of {total}", { step: step + 1, total: 7 })}{" "}
              {step >= 3 && (
                <span className="success" key={step}>
                  {step === 6 ? t("Recalled") : t("Correct")}
                </span>
              )}
            </small>
            <h1 key={"prompt-" + step} aria-live="polite">
              {
                [
                  t("Meet the phrase"),
                  t("Make the connection"),
                  t("What does it mean?"),
                  t("Put it together"),
                  t("Type the phrase"),
                  review
                    ? progress.pending.includes(reviewId)
                      ? t("Try that phrase again")
                      : reviewId === id
                        ? t("From memory")
                        : t("Recall an earlier phrase")
                    : t("From memory"),
                  id === 4 ? t("Ask for a lower fare.") : prompts[id],
                ][step]
              }
            </h1>
            {step <= 1 && card(id)}
            {step === 1 && (
              <p className="bridge" lang={appLanguage}>
                {p.bridge}
              </p>
            )}
            {step < 2 && (
              <button className="primary" onClick={advance}>
                {next} →
              </button>
            )}
            {step === 2 && (
              <>
                <h2>{p.roman}</h2>
                {order(choices).map((i) => (
                  <button
                    key={i}
                    data-wrong={picked === i}
                    onClick={() => {
                      pick(i);
                      if (i === id) advance();
                      else {
                        rememberMistake();
                        feedback(
                          phrases[i].meaning +
                            " = " +
                            phrases[i].roman +
                            " · " +
                            t("Try again"),
                        );
                      }
                    }}
                  >
                    <span lang={appLanguage}>{phrases[i].meaning}</span>
                  </button>
                ))}
              </>
            )}
            {step === 3 && (
              <>
                <p lang={appLanguage}>{p.meaning}</p>
                <article className="assembly" aria-live="polite">
                  {built.map((i) => (
                    <span key={i}>
                      {i > 0 &&
                      id !== 0 &&
                      !chunks[i].startsWith("-") &&
                      !(id === 3 && target === "kn")
                        ? " "
                        : ""}
                      {chunks[i]}
                    </span>
                  ))}
                  {built.length === 0 && t("Tap the pieces in order")}
                </article>
                <div className="chunks">
                  {order(pieces.map((_, i) => i)).map((i) => (
                    <button
                      key={i}
                      data-wrong={!!error && picked === i}
                      disabled={built.includes(i)}
                      onClick={() =>
                        i !== built.length
                          ? (pick(i), wrong())
                          : i === chunks.length - 1
                            ? advance()
                            : (feedback(""), build([...built, i]))
                      }
                    >
                      {pieces[i]}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 4 && card(id)}
            {step === 5 && (
              <h2 lang={appLanguage}>{phrases[expected].meaning}</h2>
            )}
            {step === 6 && id === 1 && <h2>{route.place}</h2>}
            {step >= 4 && input()}
            {step === 6 && id === 4 && (
              <p>
                {t("To agree, say")} <b>{phrases[5].roman}</b> (
                {phrases[5].meaning}).
                {t("To object, say")} <b>{phrases[6].roman}</b> (
                {phrases[6].meaning}).
              </p>
            )}
          </>
        )}
        {screen === "ride" && (
          <>
            <small>
              {solo ? t("On my own") : t("Guided ride")} · {place}
            </small>
            <h1>
              {step < 4
                ? prompts[step]
                : step === 4
                  ? t("How does that sound?")
                  : t("Deal?")}
            </h1>
            {step >= 4 && (
              <article>
                {t("Practice fare")} <strong key={fare}>₹{fare}</strong>
                {saving > 0 && (
                  <span className="saving">
                    {t("₹{amount} lower", { amount: saving })}
                  </span>
                )}
              </article>
            )}
            {solo
              ? input(true)
              : (step < 4
                  ? order([step, (step + 2) % 5, (step + 1) % 5])
                  : step === 4
                    ? [4, 6, 5]
                    : [5]
                ).map((i) => (
                  <button
                    key={i}
                    data-wrong={picked === i}
                    onClick={() => turn(i)}
                  >
                    {phrases[i].roman} ·{" "}
                    <span lang={appLanguage}>{phrases[i].meaning}</span>
                  </button>
                ))}
            {step >= 4 && (
              <button className="link" onClick={() => turn(-1)}>
                {t("No thanks · Walk away")}
              </button>
            )}
          </>
        )}
        {screen === "reward" && (
          <>
            <small>{titles[id]}</small>
            <h1>
              {id < 5
                ? t("Ticket earned!")
                : solo
                  ? "On my own!"
                  : t("Ride complete!")}
            </h1>
            {id < 5 ? (
              card(id)
            ) : (
              <>
                {scene}
                <article>
                  {place} · {left ? t("Walked away") : "₹" + fare}
                  {solo && (
                    <p>
                      {t("{score}/5 first tries", {
                        score: firstTries(missed, left, step),
                      })}
                    </p>
                  )}
                </article>
              </>
            )}
            <button
              className="primary"
              onClick={() => (id === 6 ? show("path") : start(id + 1))}
            >
              {id === 6 ? back : next + " · " + titles[id + 1]}
            </button>
          </>
        )}
        {screen === "culture" && (
          <>
            <small>
              {route.city} · <span lang={target}>{route.label}</span>
            </small>
            <h1>{t("Beyond the ride")}</h1>
            <p>{t("Read a phrase, guess its meaning, then open it.")}</p>
            <p className="culture-progress" role="status">
              {t("{count} of {total} explored", {
                count: extraStops.filter(({ category }) =>
                  progress.explored.includes(category),
                ).length,
                total: extraStops.length,
              })}
            </p>
            <ol className="culture-list">
              {extraStops.map(
                (
                  { category, phrase, roman, note, source, reply, replyRoman },
                  index,
                ) => {
                  const explored = progress.explored.includes(category);
                  return (
                    <li key={category} data-explored={explored}>
                      <details
                        onToggle={(event) => {
                          if (event.currentTarget.open && !explored) {
                            save({
                              ...progress,
                              explored: [...progress.explored, category],
                            });
                          }
                        }}
                      >
                        <summary
                          aria-current={
                            category === nextExtraStop ? "step" : undefined
                          }
                        >
                          <span
                            className="stop-marker"
                            aria-hidden={explored ? undefined : true}
                            aria-label={explored ? t("Explored") : undefined}
                          >
                            {explored ? "✓" : index + 1}
                          </span>
                          <span className="culture-title">
                            <small>{t(category)}</small>
                            <strong lang={target}>{phrase}</strong>
                            <span>{roman}</span>
                          </span>
                        </summary>
                        <div className="culture-note">
                          {reply && (
                            <p>
                              <strong lang={target}>{reply}</strong>
                              <br />
                              {replyRoman}
                            </p>
                          )}
                          <p>{note[appLanguage]}</p>
                          {source && (
                            <a href={source} target="_blank" rel="noreferrer">
                              {t("Source")} ↗
                            </a>
                          )}
                        </div>
                      </details>
                    </li>
                  );
                },
              )}
            </ol>
          </>
        )}
        {screen === "book" && (
          <>
            <h1>{t("My tickets")}</h1>
            {progress.done === 0 && (
              <p>{t("Finish your first lesson to earn a ticket.")}</p>
            )}
            {lessons
              .slice(0, Math.min(5, progress.done))
              .map((_, i) => card(i))}
          </>
        )}
        {active && <p role="status">{error}</p>}
      </section>
      <footer>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          aria-hidden="true"
        >
          <path d="M3 3l18 18M9 5a3 3 0 0 1 6 0v6M9 9v2a3 3 0 0 0 4 3M5 10v1a7 7 0 0 0 12 5m2-4v-2m-7 8v4m-4 0h8" />
        </svg>
        {t("Silent practice")}
      </footer>
    </main>
  );
}
