import { shortText } from "./situation.ts";
import { isSuggestion, type Suggestion } from "./street.ts";

export type PhotoLesson = {
  items: { text: string; meaning: string }[];
  phrases: Suggestion[];
  place: string;
  goal: string;
};

export const photoLessonLines = 30;

export function isPhotoLesson(value: unknown): value is PhotoLesson {
  if (!value || typeof value !== "object") return false;
  const lesson = value as Partial<PhotoLesson>;
  return shortText(lesson.place, 80) && shortText(lesson.goal) &&
    Array.isArray(lesson.items) && lesson.items.length > 0 && lesson.items.length <= 5 &&
    lesson.items.every((item) => item && shortText(item.text) && shortText(item.meaning)) &&
    Array.isArray(lesson.phrases) && lesson.phrases.length === 3 && lesson.phrases.every(isSuggestion);
}
