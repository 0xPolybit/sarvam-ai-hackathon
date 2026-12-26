import type { AppLanguage } from "./ui.ts";

const nameGreetings: Record<AppLanguage, string> = {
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

export function nameGreeting(language: AppLanguage, name: string) {
  return nameGreetings[language].replace("{name}", name);
}

export function spokenNameGreeting(language: AppLanguage, name: string) {
  // Urdu speech uses Devanagari with the configured Hindi voice.
  if (language === "ur") return "आपसे मिलकर खुशी हुई, {name}!".replace("{name}", name);
  return nameGreeting(language, name);
}
