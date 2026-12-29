import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Image01Icon } from "@hugeicons/core-free-icons";
import type { LanguageCode } from "../content/languages";
import { photoExampleKinds, photoExampleLines, type PhotoExampleKind } from "../content/photoExamples";
import type { AppLanguage, translate } from "../content/ui";
import { coachMessageLimit } from "../lib/coach";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";
import { isPhotoLesson, photoLessonLines, type PhotoLesson } from "../lib/photoLesson";
import { browserStorage } from "../lib/browserStorage";
import { addRevisits } from "../lib/revisit";
import { maxPhotoBytes, photoTypes } from "../lib/readPhoto";
import { Conversation } from "./Conversation";
import { SpeakText } from "./Listen";
import { drawPhotoExample } from "./photoBoard";

type Label = Parameters<typeof translate>[1];

export function CoachPhoto({
  t,
  onAsk,
  disabled = false,
  target,
  language,
  routeKey,
  sound,
  say,
}: {
  t: (label: Label, values?: Record<string, string | number>) => string;
  onAsk?: (text: string) => void;
  disabled?: boolean;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  say: (src: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [crop, setCrop] = useState([0, 0, 0, 0]);
  const image = useRef<HTMLImageElement>(null);
  const [preview, setPreview] = useState("");
  const [lines, setLines] = useState<string[] | null>(null);
  const [excluded, setExcluded] = useState<number[]>([]);
  const selected = lines?.filter((line, i) => line.trim() && !excluded.includes(i)) ?? [];
  const [partial, setPartial] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Label | null>(null);
  const [example, setExample] = useState<PhotoExampleKind | null>(null);
  const [exampleUsed, setExampleUsed] = useState(false);
  const [lesson, setLesson] = useState<PhotoLesson | null>(null);
  const library = routeKey + "-photo-" + language;
  const [saved, setSaved] = useState<PhotoLesson[]>([]);
  const lessonSaved = lesson !== null && saved.includes(lesson);
  function loadSaved(): PhotoLesson[] {
    try {
      return JSON.parse(browserStorage.getItem(library) ?? "[]").filter(isPhotoLesson);
    } catch {
      return [];
    }
  }
  function save(items: PhotoLesson[]) {
    browserStorage.setItem(library, JSON.stringify(items));
    setSaved(items);
  }
  const [talking, setTalking] = useState(false);
  const [open, setOpen] = useState(false);
  const [boards, setBoards] = useState<Partial<Record<PhotoExampleKind, { file: File; url: string }>>>({});

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!open) return;
    let live = true;
    const urls: string[] = [];
    for (const kind of photoExampleKinds) {
      drawPhotoExample(target, kind).then((file) => {
        if (!live) return;
        const url = URL.createObjectURL(file);
        urls.push(url);
        setBoards((current) => ({ ...current, [kind]: { file, url } }));
      }, () => {
        // Choosing a photo still works without the examples.
      });
    }
    return () => {
      live = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [target, open]);
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function close() {
    setOpen(false);
    setBoards({});
    request.current?.abort();
    request.current = null;
    setBusy(false);
    choose(null);
  }

  function choose(file: File | null, kind: PhotoExampleKind | null = null) {
    setCrop([0, 0, 0, 0]);
    setPhoto(file);
    setExample(kind);
    setExampleUsed(false);
    setLines(null);
    setExcluded([]);
    setPartial(false);
    setError(null);
    setLesson(null);
    setTalking(false);
  }

  async function read() {
    if (!photo || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError(null);
    try {
      let body: Blob = photo;
      if (crop.some(Boolean) && image.current) {
        const source = image.current;
        const [top, right, bottom, left] = crop;
        const w = source.naturalWidth / 100;
        const h = source.naturalHeight / 100;
        const width = w * (100 - left - right);
        const height = h * (100 - top - bottom);
        const scale = Math.min(1, 1800 / Math.max(width, height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        canvas.getContext("2d")!.drawImage(source, left * w, top * h, width, height, 0, 0, canvas.width, canvas.height);
        body = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/jpeg", 0.9));
      }
      const response = await fetch("/api/read-photo", {
        method: "POST",
        headers: { "content-type": body.type },
        body,
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60_000)]),
      });
      if (!example && await hitDailyLimit(response)) return setError(dailyLimitMessage);
      if (!response.ok) throw new Error("Could not read photo");
      const { lines, partial } = await response.json();
      if (controller.signal.aborted) return;
      if (!Array.isArray(lines) || !lines.every((line) => typeof line === "string"))
        throw new Error("Invalid photo response");
      setLines(lines);
      setPartial(partial === true);
    } catch {
      if (controller.signal.aborted) return;
      if (example) {
        setLines(photoExampleLines(target, example));
        setExampleUsed(true);
      } else {
        setError("Could not read the photo. Try again.");
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  async function practise(text: string[]) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/photo-lesson", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: text.slice(0, photoLessonLines).map((line) => line.slice(0, 300)), target, language,
        }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(28_000)]),
      });
      if (await hitDailyLimit(response)) return setError(dailyLimitMessage);
      if (!response.ok) throw new Error("Lesson unavailable");
      const { lesson } = await response.json();
      if (!isPhotoLesson(lesson)) throw new Error("Invalid photo lesson");
      if (controller.signal.aborted) return;
      setLesson(lesson);
      dialog.current?.scrollTo(0, 0);
      addRevisits(routeKey, lesson.phrases);
    } catch {
      if (!controller.signal.aborted) setError("Couldn’t make a lesson. Try again.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function ask(line: string) {
    const prefix = t("What does this text mean?") + " “";
    const text =
      prefix + line.slice(0, coachMessageLimit - prefix.length - 1) + "”";
    dialog.current?.close();
    onAsk?.(text);
  }

  return (
    <>
      <button
        className="key coach-photo-open"
        type="button"
        disabled={disabled}
        onClick={() => { setSaved(loadSaved()); setOpen(true); dialog.current?.showModal(); }}
      >
        <HugeiconsIcon icon={Image01Icon} size={20} />
        {t("Read a photo")}
      </button>
      <dialog
        className="ticket-dialog coach-photo"
        ref={dialog}
        onClose={close}
        aria-labelledby="read-photo-title"
      >
        {open && <>
        <div className="ticket-dialog-head">
          <h2 id="read-photo-title">{t("Read a photo")}</h2>
          <button
            className="icon"
            aria-label={t("Close")}
            onClick={() => dialog.current?.close()}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
          </button>
        </div>
        {!photo && <p>{t("Try a sign, menu, ticket, notice, or handwritten note.")}</p>}
        {!photo && !error && Object.keys(boards).length > 0 && (
          <PhotoExamples boards={boards} t={t} onChoose={(kind) => choose(boards[kind]?.file ?? null, kind)} />
        )}
        {!lesson && !photo && saved.map((item, i) => (
          <div className="ticket-quiz" key={i}>
            <button className="key" onClick={() => setLesson(item)} dir="auto">{item.place} · {item.goal}</button>
            <button className="link" onClick={() => save(saved.filter(other => other !== item))}>{t("Delete lesson")}</button>
          </div>
        ))}
        {!lesson && <label className="key coach-file">
          {t("Choose a photo")}
          <input
            type="file"
            accept={photoTypes.join(",")}
            disabled={busy}
            aria-label={t("Choose a photo")}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              if (
                !photoTypes.some((type) => type === file.type) ||
                !file.size ||
                file.size > maxPhotoBytes
              ) {
                choose(null);
                setError("Use a JPG or PNG up to 4 MB.");
              } else {
                choose(file);
              }
            }}
          />
        </label>}
        {preview && !talking && (
          <img
            ref={image}
            style={{ clipPath: "inset(" + crop.join("% ") + "%)" }}
            className="coach-photo-preview"
            src={preview}
            alt={t("Selected photo")}
          />
        )}
        {preview && !example && !lines && <details className="local-tip">
          <summary>{t("Crop photo")}</summary>
          {["↑", "→", "↓", "←"].map((side, i) => <label key={side} className="photo-line" dir="ltr">
            {side}
            <input type="range" min={0} max={45} step={1} disabled={busy} value={crop[i]}
              onChange={event => setCrop(crop.map((v, j) => i === j ? Number(event.target.value) : v))} />
            {crop[i]}%
          </label>)}
        </details>}
        {!lines && !lesson && (
          <>
            <p className="coach-photo-note">
              {t("Your photo is sent to Sarvam to read the text.")}
            </p>
            <button
              className="key primary"
              type="button"
              disabled={!photo || busy}
              onClick={() => void read()}
            >
              {t("Read text")}
            </button>
          </>
        )}
        {busy && <p role="status">{t(lines ? "Making your lesson…" : "Reading the photo…")}</p>}
        {error && <p role="alert">{t(error)}</p>}
        {lesson && (talking ? (
          <>
            <p><strong>{t("Your goal")}</strong>: <span dir="auto">{lesson.goal}</span></p>
            <Conversation scene={{ scene: { name: lesson.place, goal: lesson.goal } }} vehicle="toto" mood="think"
              {...{ target, language, routeKey, sound, t }}
              success={<p role="status">{t("Nice work!")}</p>} onSuccess={() => {}} />
          </>
        ) : (
          <div className="ticket-quiz">
            <button type="button" className="key" aria-disabled={lessonSaved}
              onClick={() => { if (!lessonSaved) save([lesson, ...loadSaved()]); }}>
              <span aria-live="polite">{t(lessonSaved ? "Lesson saved" : "Save lesson")}</span>
            </button>
            <h3>{t("What it says")}</h3>
            <dl className="photo-items">
              {lesson.items.map((item, index) => (
                <div key={index}>
                  <dt lang={target} dir="auto">{item.text}</dt>
                  <dd dir="auto">{item.meaning}</dd>
                </div>
              ))}
            </dl>
            <h3>{t("Phrases to try")}</h3>
            <ul className="prep-phrases">
              {lesson.phrases.map((phrase) => (
                <li key={phrase.phrase}>
                  <div>
                    <strong lang={target} dir="auto" data-spoken={phrase.phrase}>{phrase.phrase}</strong>
                    <span dir="auto" data-spoken={phrase.phrase}>{phrase.roman}</span>
                    <span dir="auto">{phrase.meaning}</span>
                  </div>
                  <SpeakText language={target} text={phrase.phrase} label={t("Listen") + ": " + phrase.roman}
                    unavailable={t("Audio unavailable")} onPlay={say} />
                </li>
              ))}
            </ul>
            <p role="status">{t("Saved for revision")}</p>
            <button type="button" className="key primary" onClick={() => setTalking(true)}>{t("Start talking")}</button>
          </div>
        ))}
        {lines && !lesson &&
          (lines.length === 0 ? (
            <p role="status">{t("No readable text found.")}</p>
          ) : (
            <>
              {partial && (
                <p role="status">{t("Some text could not be read.")}</p>
              )}
              {exampleUsed && (
                <p role="status">{t("Photo reading is unavailable, so this uses the example’s saved text.")}</p>
              )}
              <h3>{t("Text from your photo")}</h3>
              <p role="status">{selected.length} / {photoLessonLines}</p>
              <ol className="coach-photo-lines">
                {lines.map((line, index) => (
                  <li key={index}>
                    <label className="photo-line">
                      <input type="checkbox" checked={!excluded.includes(index)} disabled={busy}
                        onChange={event => setExcluded(event.target.checked
                          ? excluded.filter(i => i !== index) : [...excluded, index])} />
                      <span dir="auto" data-spoken={line}>{line}</span>
                    </label>
                    <details>
                      <summary>{t("Edit text")}</summary>
                      <input type="text" dir="auto" aria-label={t("Edit text")} maxLength={300} disabled={busy} value={line}
                        onChange={event => setLines(lines.map((text, i) => i === index ? event.target.value : text))} />
                    </details>
                    {line.trim() && <SpeakText key={line} language={target} text={line}
                      label={t("Listen") + ": " + line} unavailable={t("Audio unavailable")} onPlay={say} />}
                    {onAsk && (
                      <button
                        className="link"
                        type="button"
                        onClick={() => ask(line)}
                      >
                        {t("Ask Coach")}
                      </button>
                    )}
                  </li>
                ))}
              </ol>
              <button type="button" className="key primary" disabled={busy || !selected.length || selected.length > photoLessonLines} onClick={() => void practise(selected)}>
                {t("Practise this")}
              </button>
            </>
          ))}
        </>}
      </dialog>
    </>
  );
}

function PhotoExamples({ boards, t, onChoose }: {
  boards: Partial<Record<PhotoExampleKind, { url: string }>>;
  t: (label: Label) => string;
  onChoose: (kind: PhotoExampleKind) => void;
}) {
  return (
    <div className="photo-examples">
      {photoExampleKinds.map((kind) => boards[kind] && (
        <button type="button" key={kind} onClick={() => onChoose(kind)}>
          <img src={boards[kind].url} alt="" />
          <span>{t(kind)}</span>
        </button>
      ))}
    </div>
  );
}
