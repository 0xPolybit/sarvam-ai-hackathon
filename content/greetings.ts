import type { AppLanguage } from "./ui.ts";

export const nameGreetings: Record<AppLanguage, string> = {
  en: "Nice to meet you, {name}!",
  hi: "आपसे मिलकर अच्छा लगा, {name}!",
  bn: "আপনার সঙ্গে পরিচিত হয়ে ভালো লাগল, {name}!",
  mr: "तुमच्याशी भेटून आनंद झाला, {name}!",
  te: "మిమ్మల్ని కలవడం చాలా సంతోషం, {name}!",
  ta: "உங்களைச் சந்தித்ததில் மகிழ்ச்சி, {name}!",
  gu: "તમને મળીને આનંદ થયો, {name}!",
  ur: "آپ سے مل کر خوشی ہوئی، {name}!",
  kn: "ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾದದ್ದು ಸಂತೋಷ, {name}!",
  or: "ଆପଣଙ୍କୁ ଭେଟିବା ପାଇଁ ଖୁସି, {name}!",
  ml: "നിങ്ങളെ കണ്ടതിൽ സന്തോഷം, {name}!",
};

// Spoken text for the name greeting. Urdu uses the Hindi voice with Devanagari text
// because Sarvam text-to-speech does not offer an Urdu voice yet.
export const nameGreetingSpeech: Record<AppLanguage, string> = {
  ...nameGreetings,
  ur: "आपसे मिलकर खुशी हुई, {name}!",
};

export function nameGreeting(language: AppLanguage, name: string) {
  return nameGreetings[language].replace("{name}", name);
}
