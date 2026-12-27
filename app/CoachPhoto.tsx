import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Image01Icon } from "@hugeicons/core-free-icons";
import type { translate } from "../content/ui";
import { coachMessageLimit } from "../lib/coach";
import { maxPhotoBytes, photoTypes } from "../lib/readPhoto";

type Label = Parameters<typeof translate>[1];

export function CoachPhoto({
  t,
  onAsk,
  disabled,
}: {
  t: (label: Label, values?: Record<string, string | number>) => string;
  onAsk: (text: string) => void;
  disabled: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [lines, setLines] = useState<string[] | null>(null);
  const [partial, setPartial] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Label | null>(null);

  useEffect(() => () => request.current?.abort(), []);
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
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setPhoto(null);
    setLines(null);
    setError(null);
  }

  async function read() {
    if (!photo || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/read-photo", {
        method: "POST",
        headers: { "content-type": photo.type },
        body: photo,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Could not read photo");
      const { lines, partial } = await response.json();
      if (controller.signal.aborted) return;
      if (!Array.isArray(lines) || !lines.every((line) => typeof line === "string"))
        throw new Error("Invalid photo response");
      setLines(lines);
      setPartial(partial === true);
    } catch {
      if (!controller.signal.aborted)
        setError("Could not read the photo. Try again.");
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
    onAsk(text);
  }

  return (
    <>
      <button
        className="key coach-photo-open"
        type="button"
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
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
        <label className="key coach-file">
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
              setLines(null);
              if (
                !photoTypes.some((type) => type === file.type) ||
                !file.size ||
                file.size > maxPhotoBytes
              ) {
                setPhoto(null);
                setError("Use a JPG or PNG up to 4 MB.");
              } else {
                setPhoto(file);
                setError(null);
              }
            }}
          />
        </label>
        {preview && (
          <img
            className="coach-photo-preview"
            src={preview}
            alt={t("Selected photo")}
          />
        )}
        {!lines && (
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
              {t(busy ? "Reading the photo…" : "Read text")}
            </button>
          </>
        )}
        {busy && <p role="status">{t("Reading the photo…")}</p>}
        {error && <p role="alert">{t(error)}</p>}
        {lines &&
          (lines.length === 0 ? (
            <p role="status">{t("No readable text found.")}</p>
          ) : (
            <>
              {partial && (
                <p role="status">{t("Some text could not be read.")}</p>
              )}
              <h3>{t("Text from your photo")}</h3>
              <ol className="coach-photo-lines">
                {lines.map((line, index) => (
                  <li key={index}>
                    <p dir="auto">{line}</p>
                    <button
                      className="link"
                      type="button"
                      onClick={() => ask(line)}
                    >
                      {t("Ask Coach")}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          ))}
      </dialog>
    </>
  );
}
