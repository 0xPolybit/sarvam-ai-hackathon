import { HugeiconsIcon } from "@hugeicons/react";
import { VolumeUpIcon } from "@hugeicons/core-free-icons";
import { phraseAudio } from "../lib/audio";

export function Listen({
  language,
  text,
  label,
  onPlay,
}: {
  language: string;
  text: string;
  label: string;
  onPlay: (src: string) => void;
}) {
  const src = phraseAudio(language, text);
  if (!src) return null;
  return (
    <button
      type="button"
      className="listen"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onPlay(src);
      }}
    >
      <HugeiconsIcon icon={VolumeUpIcon} size={20} strokeWidth={2.2} />
    </button>
  );
}
