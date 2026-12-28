import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { chapterMeaningLabel, chapters, chapterStops, type Chapter } from "../content/chapters";
import { validCoachReply } from "../lib/coach";
import { cities, type LanguageCode } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { browserStorage } from "../lib/browserStorage";
import { addRevisits, readRevisits } from "../lib/revisit";
import { recordReview, reviews } from "../lib/review";
import { boundaries } from "../content/boundaries";
import { Recall } from "./Revisits";
import { SkillCheck } from "./SkillCheck";
import { OfflinePack } from "./OfflinePack";
import { VoiceAnswer } from "./VoiceAnswer";
import { Conversation } from "./Conversation";
import { SpeakText } from "./Listen";
import type { PrepPhrase } from "./PhraseCheck";
import type { useSound } from "./useSound";

type Props = {
  home: LanguageCode;
  ride: (PrepPhrase & { bridge: string })[];
  language: AppLanguage;
  target: LanguageCode;
  routeKey: string;
  sound: ReturnType<typeof useSound>;
  t: (label: Parameters<typeof translate>[1]) => string;
};

export function QuickPhrases({ home, ride, target, language, routeKey, sound, t }: Props) {
  const priceWords: Partial<Record<LanguageCode, string[]>> = {
    hi: ["थोड़ा", "कम", "कीजिए"],
    bn: ["একটু", "কম", "করুন"],
    kn: ["ಸ್ವಲ್ಪ", "ಕಮ್ಮಿ", "ಮಾಡಿ"],
  };
  const words = priceWords[target];
  const known = priceWords[home];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<PrepPhrase & { bridge: string; group?: string } | null>(null);
  const [showOnly, setShowOnly] = useState(false);
  const [talk, setTalk] = useState(false);
  const [minutes, setMinutes] = useState(5);
  const [count, setCount] = useState(0);
  const [checking, setChecking] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [revealed, setRevealed] = useState("");
  const translating = useRef<AbortController | null>(null);
  useEffect(() => () => translating.current?.abort(), []);
  const [status, setStatus] = useState<"idle" | "waiting" | "failed">("idle");
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [onlyStars, setOnlyStars] = useState(false);
  const [topic, setTopic] = useState("");
  const [stars, setStars] = useState<string[]>([]);
  const key = routeKey + "-stars";
  const groups = Object.keys(chapters) as Chapter[];
  const all = open ? [
    ...ride.map(item => ({ ...item, group: t("Getting around") })),
    ...groups.flatMap(group => chapterStops(target, group).map(item => ({
      native: item.phrase, roman: item.roman, group: t(group),
      meaning: item.meaning?.[language] ?? item.meaning?.en ?? t(chapterMeaningLabel(item.category)),
      bridge: item.note[language] ?? item.note.en,
    }))),
    ...boundaries(target, language).map(item => ({ ...item, group: t("Saying no") })),
    ...readRevisits(routeKey).map(item => ({ ...item, native: item.phrase,
      group: t("Saved for revision"), bridge: item.tip ?? "" })),
  ] : [];
  const knownPhrase = all.some(item => item.native === selected?.native);
  const savedPhrase = selected?.group === t("Saved for revision");
  const saved = open ? reviews(routeKey) : new Map<string, { due: number; level: number; last: number }>();
  const unique = [...new Map(all.map(item => [item.native, item])).values()];
  const due = unique
    .filter(item => (saved.get(item.native)?.due ?? 0) <= Date.now())
    .sort((a, b) => {
      const rank = (text: string) => saved.has(text) ? 0 : stars.includes(text) ? 1 : 2;
      return rank(a.native) - rank(b.native);
    });
  const mistakes = unique
    .filter(item => saved.get(item.native)?.level === 0)
    .sort((a, b) => (saved.get(b.native)?.last ?? 0) - (saved.get(a.native)?.last ?? 0));
  const [retryList, setRetryList] = useState<typeof mistakes>([]);
  const current = retryList[count];
  const declining = topic === t("Saying no");
  const results = all.filter(item => (!topic || item.group === topic)
    && (!onlyStars || stars.includes(item.native))
    && [item.native, item.roman, item.meaning].some(value =>
      value.normalize().replaceAll("’", "'").toLowerCase().includes(query.trim().normalize().replaceAll("’", "'").toLowerCase())));

  async function translateQuery() {
    const controller = new AbortController();
    translating.current = controller;
    setStatus("waiting");
    try {
      const response = await fetch("/api/coach", {
        method: "POST", headers: { "content-type": "application/json" },
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]),
        body: JSON.stringify({ home, target, language, history: [
          { role: "user", text: "Translate " + query.trim() + " into " + cities[target].name },
        ] }),
      });
      const { reply } = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || !validCoachReply(reply) || reply.kind !== "translation" || reply.language !== target)
        throw Error();
      setSelected({ native: reply.text, roman: reply.pronunciation, meaning: query.trim(), bridge: "" });
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    }
  }

  function toggle(native: string) {
    const next = stars.includes(native) ? stars.filter(s => s !== native) : [...stars, native];
    setStars(next);
    browserStorage.setItem(key, JSON.stringify(next));
  }

  return <>
    <button className="key" onClick={() => {
      sound.stop();
      try {
        const saved = JSON.parse(browserStorage.getItem(key) ?? "[]");
        setStars(Array.isArray(saved) ? saved : []);
      } catch {
        setStars([]);
      }
      try {
        const items = JSON.parse(browserStorage.getItem(routeKey + "-recent") ?? "[]");
        setRecent(Array.isArray(items) ? items.slice(0, 5) : []);
      } catch {
        setRecent([]);
      }
      const preferred = Number(browserStorage.getItem(routeKey + "-minutes"));
      setMinutes([5, 10, 15].includes(preferred) ? preferred : 5);
      setOpen(true);
      dialog.current?.showModal();
    }}><HugeiconsIcon icon={BubbleChatIcon} size={20} strokeWidth={2} aria-hidden="true" />{t("Quick phrases")}</button>
    <dialog ref={dialog} onKeyDown={event => {
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey &&
          !(event.target instanceof HTMLInputElement)) {
        const search = dialog.current?.querySelector<HTMLInputElement>("input[type=search]");
        if (search) {
          event.preventDefault();
          search.focus();
        }
      }
    }} className="ticket-dialog quick" aria-label={t("Quick phrases")}
      onClose={() => { setShowOnly(false); translating.current?.abort(); setStatus("idle"); sound.stop(); setOpen(false); setChecking(false); setReviewing(false); setRevealed(""); setTalk(false); setSelected(null); }}>
      {open && <>
        {showOnly && selected ? <div className="rescue-display">
          <strong lang={target} dir="auto" data-spoken={selected.native}>{selected.native}</strong>
          <p dir="auto" data-spoken={selected.native}>{selected.roman}</p>
          <SpeakText language={target} text={selected.native} label={t("Listen")}
            unavailable={t("Audio unavailable")} onPlay={sound.replay} />
          <button autoFocus className="key" onClick={() => { sound.stop(); setShowOnly(false); }}>{t("Back")}</button>
        </div> : <>
        <div className="ticket-dialog-head">
          <h2>{t("Quick phrases")}</h2>
          <button className="icon" aria-label={t("Close")} onClick={() => dialog.current?.close()}>
            <HugeiconsIcon icon={Cancel01Icon} />
          </button>
        </div>
        {checking ? <>
          <button className="link" onClick={() => setChecking(false)}>{t("Back")}</button>
          <SkillCheck {...{ ride, target, language, routeKey, t }} />
        </> : reviewing ? <>
          <button className="link" onClick={() => { setReviewing(false); setRevealed(""); }}>{t("Back")}</button>
          <h3>{t("Daily review")} · {count}/{retryList.length}</h3>
          {revealed ? <>
            <strong lang={target} dir="auto">{revealed}</strong>
            <button className="key" onClick={() => { setCount(count + 1); setRevealed(""); }}>{t("Continue")}</button>
          </> : current ? <Recall key={current.native} item={{ ...current, phrase: current.native }}
            target={target} t={t}
            onRight={() => {
              recordReview(routeKey, current.native, true);
              setRevealed(current.native);
              sound.play("correct");
            }}
            onMiss={() => { recordReview(routeKey, current.native, false); sound.play("retry"); }}
            onShow={() => {
              recordReview(routeKey, current.native, false);
              setRevealed(current.native);
            }} /> : <p role="status">{t("Nice work!")}</p>}
        </> : selected ? <>
          <button className="link" onClick={() => {
            sound.stop();
            if (talk) setTalk(false);
            else setSelected(null);
          }}>{t("Back")}</button>
          {talk ? <Conversation scene={{ scene: { name: "Everyday conversation", goal: selected.meaning.slice(0, 180) } }}
            target={target} language={language} routeKey={routeKey} t={t} sound={sound.enabled}
            vehicle="auto" mood="happy" onSuccess={() => {}}
            success={<button className="key primary" onClick={() => setTalk(false)}>{t("Continue")}</button>} />
          : <>
            <div className="show-phrase">
              <strong lang={target} dir="auto" data-spoken={selected.native}>{selected.native}</strong>
              <p dir="auto" data-spoken={selected.native}>{selected.roman}</p>
              <SpeakText language={target} text={selected.native} label={t("Listen")}
                unavailable={t("Audio unavailable")} onPlay={sound.replay} />
            </div>
            <h3 dir="auto">{selected.meaning}</h3>
            <div className="play-preferences">
              <button className="key primary" onClick={() => { sound.stop(); setShowOnly(true); }}>{t("Show the phrase")}</button>
              {knownPhrase &&
                <button className="chip" aria-pressed={stars.includes(selected.native)} onClick={() => toggle(selected.native)}>★ {t("Favourites")}</button>}
            </div>
            <VoiceAnswer compare language={target} t={t} onResult={() => {}}
              onActiveChange={active => { if (active) sound.stop(); }} />
            {(!knownPhrase || savedPhrase) &&
              <button type="button" className="key" disabled={savedPhrase} onClick={() => {
                addRevisits(routeKey, [{ phrase: selected.native, roman: selected.roman, meaning: selected.meaning }]);
                setSelected({ ...selected, group: t("Saved for revision") });
              }}><span aria-live="polite">{t(savedPhrase ? "Saved for revision" : "Save phrase")}</span></button>}
            {known && words && selected.native === words.join(" ") && (
              <div className="word-pairs">
                {words.map((word, i) => <details key={word}>
                  <summary lang={target}>{word}</summary>
                  <bdi lang={home}>{known[i]}</bdi>
                </details>)}
              </div>
            )}
            {selected.bridge && <p dir="auto">{selected.bridge}</p>}
            {all.some(item => item.native === selected.native && item.group !== t("Saved for revision")) &&
              <a className="link" target="_blank" rel="noreferrer"
                href={"https://github.com/0xPolybit/sarvam-ai-hackathon/issues/new?" + new URLSearchParams({
                  title: "Translation review · " + target + " / " + language,
                  body: [selected.native, selected.roman, selected.meaning].join("\n"),
                })}>{t("Report a translation")} ↗ GitHub</a>}
            <button className="key primary" onClick={() => { sound.stop(); setTalk(true); }}>{t("Practise this")}</button>
          </>}
        </> : <>
        {!declining && <>
        <input type="search" dir="auto" placeholder={t("Search phrases")} aria-label={t("Search phrases")}
          value={query} maxLength={180} onChange={event => {
            translating.current?.abort();
            setStatus("idle");
            setQuery(event.target.value);
          }} />
        {query.trim() && <button className="key" disabled={status === "waiting"} onClick={translateQuery}>
          {status === "waiting" ? t("Checking…") : t("Ask Coach")} · {cities[target].names[language]}
        </button>}
        {status === "failed" && <p role="alert">{t("The coach is unavailable right now. Try again shortly.")}</p>}
        </>}
        <button className="chip boundary-toggle" aria-pressed={declining} onClick={() => {
          translating.current?.abort();
          setStatus("idle");
          setOnlyStars(false);
          setQuery("");
          setTopic(declining ? "" : t("Saying no"));
        }}>{declining && t("Back") + " · "}{t("Saying no")}</button>
        {!declining && <>
        <div className="play-preferences">
          <button className="chip" disabled={status === "waiting"} onClick={() => setChecking(true)}>{t("Skill check")}</button>
          <button className="chip" disabled={status === "waiting"} onClick={() => { setRetryList(due.slice(0, minutes)); setCount(0); setReviewing(true); }}>
            {t("Daily review")} · {Math.min(minutes, due.length)}
          </button>
          {mistakes.length > 0 && <button className="chip" disabled={status === "waiting"} onClick={() => {
            setRetryList(mistakes.slice(0, minutes));
            setCount(0);
            setReviewing(true);
          }}>{t("Try again")} · {Math.min(minutes, mistakes.length)}</button>}
          <select className="review-length" aria-label={t("Minutes")} value={minutes} onChange={event => {
            setMinutes(Number(event.target.value));
            browserStorage.setItem(routeKey + "-minutes", event.target.value);
          }}>
            {[5, 10, 15].map(n => <option key={n} value={n}>{n} {t("Minutes")}</option>)}
          </select>
        </div>
        <div className="play-preferences">
          <select aria-label={t("Chapters")} value={topic} onChange={event => {
            if (event.target.value === t("Saying no")) {
              translating.current?.abort();
              setStatus("idle");
              setOnlyStars(false);
              setQuery("");
            }
            setTopic(event.target.value);
          }}>
            <option value="">{t("Chapters")}</option>
            {[...new Set(all.map(p => p.group))].map(group => <option key={group}>{group}</option>)}
          </select>
          <button className="chip" aria-pressed={onlyStars} onClick={() => setOnlyStars(!onlyStars)}>★ {t("Favourites")}</button>
        </div>
        </>}
        {results.length > 0 && !declining && <OfflinePack target={target} t={t} phrases={results} />}
        {!results.length && <p role="status">{t("No matches")}</p>}
        {!query && !onlyStars && !topic && recent.length > 0 && <div className="recent-phrases">
          {recent.map(native => {
            const item = all.find(p => p.native === native);
            return item && <button key={native} className="chip" dir="auto"
              onClick={() => { setSelected(item); dialog.current?.scrollTo(0, 0); }}>{item.roman}</button>;
          })}
        </div>}
        {results.map((item, i) => <article key={item.native + i}>
          <button className="phrase-open" onClick={() => {
            translating.current?.abort();
            setStatus("idle");
            if (item.group !== t("Saved for revision")) {
              const next = [item.native, ...recent.filter(text => text !== item.native)].slice(0, 5);
              setRecent(next);
              browserStorage.setItem(routeKey + "-recent", JSON.stringify(next));
            }
            setSelected(item);
            dialog.current?.scrollTo(0, 0);
          }}>
            <strong lang={target} dir="auto" data-spoken={item.native}>{item.native}</strong>
            <p dir="auto" data-spoken={item.native}>{item.roman}</p>
            <p dir="auto">{item.meaning}</p>
          </button>
          <button className="icon" aria-label={t("Favourites") + ": " + item.roman}
            aria-pressed={stars.includes(item.native)} onClick={() => toggle(item.native)}>
            {stars.includes(item.native) ? "★" : "☆"}
          </button>
          <SpeakText language={target} text={item.native} label={t("Listen") + ": " + item.roman}
            unavailable={t("Audio unavailable")} onPlay={sound.replay} />
        </article>)}
        {declining && <OfflinePack target={target} t={t} phrases={results} />}
        </>}
        </>}
      </>}
    </dialog>
  </>;
}
