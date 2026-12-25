"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BubbleChatIcon,
  Cancel01Icon,
  LanguageSquareIcon,
  LinkSquare02Icon,
  Route01Icon,
  Ticket01Icon,
} from "@hugeicons/core-free-icons";
import { appLanguageNames } from "../content/ui";
import { cities, useParley } from "../lib/useParley";
import { worldVariables } from "../brand/tokens";
import Auto from "./Auto";
import City from "./City";
import { Fare } from "./Fare";
import { easeInOut, easeOut, navigate, reduced } from "./motion";
import { Logo, Pom } from "./Pom";
import { RoadMap } from "./RoadMap";
import { ChapterGrid } from "./ChapterGrid";
import { chapterStops, type Chapter } from "../content/chapters";
import { Ticket } from "./Ticket";

const greetings = { bn: "নমস্কার!", hi: "नमस्ते!", kn: "ನಮಸ್ಕಾರ!", en: "Hello!" };
const languageNames = { bn: "Bengali", hi: "Hindi", kn: "Kannada" } as const;
const tabs = [
  { screen: "path", label: "Your route", icon: Route01Icon },
  { screen: "culture", label: "Chapters", icon: BubbleChatIcon },
  { screen: "book", label: "My tickets", icon: Ticket01Icon },
] as const;

export default function Page() {
  const parley = useParley();
  const { screen, step, id, t, target, lang, appLanguage, route, error } =
    parley;
  const { phrases, progress, titles, solo, confirmed } = parley;
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [openStop, setOpenStop] = useState<string | null>(null);
  // A chosen word flies from its key into the tray.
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
  async function closeNote(dialog: HTMLDialogElement) {
    if (!reduced()) {
      const timing = {
        duration: 200,
        easing: easeOut,
        fill: "forwards",
      } as const;
      dialog.animate(
        { opacity: 0 },
        { ...timing, pseudoElement: "::backdrop" },
      );
      await dialog.animate({ transform: "translateY(100%)" }, timing).finished;
    }
    dialog.close();
  }
  useEffect(() => {
    if (document.activeElement instanceof HTMLInputElement) return;
    window.scrollTo(0, 0);
    document
      .querySelector("li:not(:first-child) > .stop[aria-current]")
      ?.scrollIntoView({ block: "center" });
  }, [screen, step, id, chapter]);
  useEffect(() => {
    document.documentElement.lang = appLanguage;
  }, [appLanguage]);

  const setup =
    screen === "home" || screen === "interface" || screen === "city";
  const tabbed = tabs.some((tab) => tab.screen === screen);
  const steps = screen === "lesson" ? 7 : 6;
  const phrase = phrases[id];
  const stops = chapter ? chapterStops(target, chapter) : [];
  const nextStop = stops.find(
    ({ category }) => !progress.explored.includes(category),
  );
  const extra = stops.find(({ category }) => category === openStop);
  const typing =
    (screen === "lesson" && step >= 4) || (screen === "ride" && solo);
  const next = Math.min(progress.done, 6);
  const mood = error
    ? "oops"
    : confirmed
      ? "cheer"
      : step >= 2
        ? "think"
        : "happy";

  const answer = (
    <form
      id="answer"
      onSubmit={(event) => {
        event.preventDefault();
        parley.submit();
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
  const ticket = (n: number) => (
    <Ticket
      key={n}
      city={route.city}
      code={route.code}
      number={n + 1}
      language={target}
      native={phrases[n].native}
      roman={phrases[n].roman}
      meaning={phrases[n].meaning}
      meaningLanguage={appLanguage}
    >
      {progress.done > n &&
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
        {screen === "home" && <Logo />}
        {(screen === "interface" || screen === "city") && (
          <button
            className="icon"
            aria-label={t("Back")}
            onClick={() => navigate("back", parley.goBack)}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2.4} />
          </button>
        )}
        {setup && !parley.editingLanguage && (
          <span
            className="dots"
            role="img"
            aria-label={t("{step} of {total}", {
              step: ["home", "interface", "city"].indexOf(screen) + 1,
              total: 3,
            })}
          >
            {["home", "interface", "city"].map((name) => (
              <span key={name} data-on={name === screen} />
            ))}
          </span>
        )}
        {tabbed && (
          <>
            <Logo />
            <button
              className="icon"
              aria-label={t("Change app language")}
              onClick={() => navigate("forward", parley.changeAppLanguage)}
            >
              <HugeiconsIcon icon={LanguageSquareIcon} strokeWidth={2.2} />
            </button>
            <button
              className="chip"
              aria-label={t("Change route")}
              onClick={() =>
                navigate("back", () => {
                  setChapter(null);
                  parley.show("home");
                })
              }
            >
              <span lang={lang}>{cities[lang].label}</span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={16}
                strokeWidth={2.6}
              />
              <span lang={target}>{route.label}</span>
            </button>
          </>
        )}
        {parley.active && (
          <>
            <button
              className="icon"
              aria-label={t("Back to lessons")}
              onClick={() => navigate("close", parley.goBack)}
            >
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
            </button>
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
          </>
        )}
      </header>

      {setup && (
        <>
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
            <h1>
              {t(
                screen === "home"
                  ? "What do you speak?"
                  : screen === "interface"
                    ? "Which language should the app use?"
                    : "Where do you want to go?",
              )}
            </h1>
            {screen === "home" && (
              <p>{t("We’ll use it to teach you a new language.")}</p>
            )}
            {screen === "interface" &&
              parley.appOptions.map((language) => (
                <button
                  className="key choice"
                  key={language}
                  onClick={() =>
                    navigate(parley.editingLanguage ? "back" : "forward", () =>
                      parley.chooseAppLanguage(language),
                    )
                  }
                >
                  <strong lang={language}>{appLanguageNames[language]}</strong>
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.4} />
                </button>
              ))}
            {screen === "home" &&
              (["bn", "hi"] as const).map((language) => (
                <button
                  className="key choice"
                  key={language}
                  onClick={() =>
                    navigate("forward", () => parley.chooseHome(language))
                  }
                >
                  <span>
                    <strong lang={language}>{cities[language].label}</strong>
                    <span>{t(languageNames[language])}</span>
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.4} />
                </button>
              ))}
            {screen === "city" &&
              (["kn", lang === "bn" ? "hi" : "bn"] as const).map((city) => (
                <button
                  className="key choice"
                  key={city}
                  onClick={() =>
                    navigate("forward", () => parley.chooseCity(city))
                  }
                >
                  <City code={city} />
                  <span>
                    <strong>{cities[city].city}</strong>
                    <span>{t(languageNames[city])}</span>
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.4} />
                </button>
              ))}
          </section>
        </>
      )}

      {screen === "path" && (
        <>
          <div className="hero">
            <h1>
              {t(
                target === "bn"
                  ? "Your first taxi ride"
                  : "Your first auto ride",
              )}
            </h1>
            <p>
              {progress.done === 7
                ? t("Best {score}/5", { score: progress.score })
                : t("Get to {place} using {language}.", {
                    place: route.place,
                    language: t(languageNames[target]),
                  })}
            </p>
          </div>
          {scene}
          <RoadMap
            name={lang + target + screen}
            stops={titles.map((title, i) => ({
              key: title,
              title,
              sub: i < Math.min(progress.done, 5) && parley.lessons[i].roman,
              state:
                i < progress.done
                  ? "done"
                  : i === progress.done
                    ? "now"
                    : "locked",
              stateLabel: t(i < progress.done ? "Completed" : "Locked"),
              onPress: () => navigate("open", () => parley.start(i)),
            }))}
            destination={
              <>
                <span className="signboard">
                  <span lang={target}>{route.script}</span>
                  <span>{route.place}</span>
                </span>
                <City code={target} />
              </>
            }
          />
          <div className="dock floating">
            <button
              className="key primary"
              onClick={() => navigate("open", () => parley.start(next))}
            >
              {t(
                progress.done === 7
                  ? "Replay"
                  : progress.done
                    ? "Continue"
                    : "Start",
              )}
              {": "}
              {titles[next]}
            </button>
          </div>
        </>
      )}

      {screen === "culture" && !chapter && (
        <ChapterGrid
          explored={progress.explored}
          t={t}
          onSelect={(topic) => navigate("forward", () => setChapter(topic))}
        />
      )}

      {screen === "culture" && chapter && (
        <>
          <div className="hero">
            <button
              className="chapter-back"
              onClick={() => navigate("back", () => setChapter(null))}
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} size={20} /> {t("Chapters")}
            </button>
            <h1>{t(chapter)}</h1>
            <p>{t("Read a phrase, guess its meaning, then open it.")}</p>
            <p role="status" className="count">
              {t("{count} of {total} explored", {
                count: stops.filter(({ category }) =>
                  progress.explored.includes(category),
                ).length,
                total: stops.length,
              })}
            </p>
          </div>
          <RoadMap
            name={lang + target + chapter}
            stops={stops.map(({ category, roman }) => ({
              key: category,
              title: roman,
              sub: t(category),
              state: progress.explored.includes(category)
                ? "done"
                : category === nextStop?.category
                  ? "now"
                  : "open",
              stateLabel: t("Explored"),
              onPress: () => setOpenStop(category),
            }))}
          />
          {extra && (
            <dialog
              className="note"
              aria-labelledby="note-title"
              ref={(dialog) => {
                if (dialog && !dialog.open) dialog.showModal();
              }}
              onCancel={(event) => {
                event.preventDefault();
                closeNote(event.currentTarget);
              }}
              onClose={() => {
                parley.explore(extra.category);
                setOpenStop(null);
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget)
                  closeNote(event.currentTarget);
              }}
            >
              <div>
                <span className="tag">{t(extra.category)}</span>
                <h2 id="note-title" lang={target}>
                  {extra.phrase}
                </h2>
                <strong>{extra.roman}</strong>
                {extra.reply && (
                  <p className="reply">
                    <strong lang={target}>{extra.reply}</strong>
                    <span>{extra.replyRoman}</span>
                  </p>
                )}
                <p>{extra.note[appLanguage]}</p>
                {extra.source && (
                  <a href={extra.source} target="_blank" rel="noreferrer">
                    {t("Source")}
                    <HugeiconsIcon
                      icon={LinkSquare02Icon}
                      size={18}
                      strokeWidth={2.2}
                    />
                  </a>
                )}
                <button
                  className="key primary"
                  onClick={(event) =>
                    closeNote(event.currentTarget.closest("dialog")!)
                  }
                >
                  {t("Continue")}
                </button>
              </div>
            </dialog>
          )}
        </>
      )}

      {screen === "book" && (
        <section className="content">
          <h1>{t("My tickets")}</h1>
          {progress.done === 0 && (
            <div className="empty">
              <Pom size={132} mood="think" />
              <p>{t("Finish your first lesson to earn a ticket.")}</p>
              <button
                className="key primary"
                onClick={() => navigate("open", () => parley.start(0))}
              >
                {t("Start")}
              </button>
            </div>
          )}
          {phrases
            .slice(0, Math.min(5, progress.done))
            .map((_, i) => ticket(i))}
        </section>
      )}

      {screen === "lesson" && (
        <section className="content" key={id}>
          <div className="ask">
            <Pom mood={mood} size={88} />
            <div className="bubble">
              {parley.reply && !error && (
                <span className="praise" key={step}>
                  {parley.reply}
                </span>
              )}
              <h1 aria-live="polite">
                <span className="swap" key={step}>
                  {
                    [
                      t("Meet the phrase"),
                      t("Make the connection"),
                      t("What does it mean?"),
                      t("Put it together"),
                      t("Type the phrase"),
                      parley.review
                        ? progress.pending.includes(parley.reviewId)
                          ? t("Try that phrase again")
                          : parley.reviewId === id
                            ? t("From memory")
                            : t("Recall an earlier phrase")
                        : t("From memory"),
                      id === 4
                        ? t("Ask for a lower fare.")
                        : parley.prompts[id],
                    ][step]
                  }
                </span>
              </h1>
            </div>
          </div>
          <div className="step" key={step}>
            {(step <= 1 || step === 4) && ticket(id)}
            {step === 1 && (
              <p className="bridge" lang={appLanguage}>
                {phrase.bridge}
              </p>
            )}
            {step === 2 && (
              <>
                <h2>{phrase.roman}</h2>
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
            {step === 3 && (
              <>
                <h2 lang={appLanguage}>{phrase.meaning}</h2>
                <div className="tray" aria-live="polite" data-right={confirmed}>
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
            {step === 5 && (
              <h2 lang={appLanguage}>{phrases[parley.expected].meaning}</h2>
            )}
            {step === 6 && id === 1 && <h2>{route.place}</h2>}
            {step === 6 && id === 4 && (
              <p className="bridge">
                {t("To agree, say")} <b>{phrases[5].roman}</b> (
                {phrases[5].meaning}). {t("To object, say")}{" "}
                <b>{phrases[6].roman}</b> ({phrases[6].meaning}).
              </p>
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
                  <button
                    className="key say"
                    key={i}
                    data-wrong={!!error && parley.picked === i}
                    data-right={confirmed && parley.picked === i}
                    disabled={confirmed}
                    onClick={() => parley.turn(i)}
                  >
                    <strong>{phrases[i].roman}</strong>{" "}
                    <span lang={appLanguage}>{phrases[i].meaning}</span>
                  </button>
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
              size={id < 5 ? 128 : 168}
              mood={parley.left ? "happy" : "cheer"}
            />
            <h1>{t(id < 5 ? "Ticket earned!" : "Ride complete!")}</h1>
            {id < 5 ? (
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
                id === 6
                  ? navigate("close", () => parley.show("path"))
                  : navigate("forward", () => parley.start(id + 1))
              }
            >
              {id === 6
                ? t("Back to lessons")
                : t("Continue") + ": " + titles[id + 1]}
            </button>
          </div>
        </>
      )}

      {parley.active && (
        <div className="dock" data-retry={!!error}>
          <p role="status">{error}</p>
          {screen === "lesson" && step < 2 && (
            <button className="key primary" onClick={parley.advance}>
              {t("Continue")}
            </button>
          )}
          {typing && (
            <button
              className="key primary"
              form="answer"
              disabled={!parley.answer.trim()}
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
              aria-current={tab.screen === screen ? "page" : undefined}
              onClick={() => {
                if (tab.screen === screen) {
                  if (chapter) navigate("back", () => setChapter(null));
                  return;
                }
                const from = tabs.findIndex((other) => other.screen === screen);
                navigate(i > from ? "forward" : "back", () => {
                  setChapter(null);
                  parley.show(tab.screen);
                });
              }}
            >
              <HugeiconsIcon icon={tab.icon} strokeWidth={2.2} />
              {t(tab.label)}
            </button>
          ))}
        </nav>
      )}
    </main>
  );
}
