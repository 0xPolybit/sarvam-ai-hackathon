import { appLanguageNames, type AppLanguage } from "./ui.ts";
import { languageNames } from "./translations.ts";

export type LanguageCode =
  | "hi"
  | "bn"
  | "mr"
  | "te"
  | "ta"
  | "gu"
  | "ur"
  | "kn"
  | "or"
  | "ml";

export const languageOrder: LanguageCode[] = [
  "hi",
  "bn",
  "mr",
  "te",
  "ta",
  "gu",
  "ur",
  "kn",
  "or",
  "ml",
];

export type RouteInfo = {
  name: string;
  label: string;
  names: Record<string, string>;
  city: string;
  code: string;
  place: string;
  rematch: string;
  script: string;
  replacement: string;
  morning: { native: string; roman: string };
};

export const cities: Record<LanguageCode, RouteInfo> = {
  hi: {
    name: "Hindi",
    label: "हिन्दी",
    names: { en: "Hindi", hi: "हिन्दी", bn: "হিন্দি" },
    city: "Delhi",
    code: "DEL",
    place: "Saket",
    rematch: "Rohini",
    script: "साकेत",
    replacement: "रोहिणी",
    morning: { native: "सुप्रभात", roman: "Suprabhat" },
  },
  bn: {
    name: "Bengali",
    label: "বাংলা",
    names: { en: "Bengali", hi: "बंगाली", bn: "বাংলা" },
    city: "Kolkata",
    code: "CCU",
    place: "Park Street",
    rematch: "Gariahat",
    script: "পার্ক স্ট্রিট",
    replacement: "গড়িয়াহাট",
    morning: { native: "সুপ্রভাত", roman: "Suprobhat" },
  },
  mr: {
    name: "Marathi",
    label: "मराठी",
    names: { en: "Marathi", hi: "मराठी", bn: "মারাঠি" },
    city: "Mumbai",
    code: "BOM",
    place: "Andheri",
    rematch: "Bandra",
    script: "अंधेरी",
    replacement: "बांद्रा",
    morning: { native: "सुप्रभात", roman: "Suprabhat" },
  },
  te: {
    name: "Telugu",
    label: "తెలుగు",
    names: { en: "Telugu", hi: "तेलुगु", bn: "তেলুগু" },
    city: "Hyderabad",
    code: "HYD",
    place: "Ameerpet",
    rematch: "Banjara Hills",
    script: "అమీర్‌పేట",
    replacement: "బంజారా హిల్స్",
    morning: { native: "శుభోదయం", roman: "Shubhodayam" },
  },
  ta: {
    name: "Tamil",
    label: "தமிழ்",
    names: { en: "Tamil", hi: "तमिल", bn: "তামিল" },
    city: "Chennai",
    code: "MAA",
    place: "Guindy",
    rematch: "Adyar",
    script: "கிண்டி",
    replacement: "அடையார்",
    morning: { native: "காலை வணக்கம்", roman: "Kaalai vanakkam" },
  },
  gu: {
    name: "Gujarati",
    label: "ગુજરાતી",
    names: { en: "Gujarati", hi: "गुजराती", bn: "গুজরাটি" },
    city: "Ahmedabad",
    code: "AMD",
    place: "Maninagar",
    rematch: "Bopal",
    script: "મણિનગર",
    replacement: "બોપલ",
    morning: { native: "સુપ્રભાત", roman: "Suprabhat" },
  },
  ur: {
    name: "Urdu",
    label: "اردو",
    names: { en: "Urdu", hi: "उर्दू", bn: "উর্দু" },
    city: "Lucknow",
    code: "LKO",
    place: "Hazratganj",
    rematch: "Gomti Nagar",
    script: "حضرت گنج",
    replacement: "گومتی نگر",
    morning: { native: "صبح بخیر", roman: "Subah bakhair" },
  },
  kn: {
    name: "Kannada",
    label: "ಕನ್ನಡ",
    names: { en: "Kannada", hi: "कन्नड़", bn: "কন্নড়" },
    city: "Bengaluru",
    code: "BLR",
    place: "MG Road",
    rematch: "Brigade Road",
    script: "ಎಂ ಜಿ ರೋಡ್",
    replacement: "ಬ್ರಿಗೇಡ್ ರೋಡ್",
    morning: { native: "ಶುಭೋದಯ", roman: "Shubhodaya" },
  },
  or: {
    name: "Odia",
    label: "ଓଡ଼ିଆ",
    names: { en: "Odia", hi: "ओड़िया", bn: "ওড়িয়া" },
    city: "Bhubaneswar",
    code: "BBI",
    place: "Master Canteen",
    rematch: "Patia",
    script: "ମାଷ୍ଟର କ୍ୟାଣ୍ଟିନ",
    replacement: "ପାଟିଆ",
    morning: { native: "ଶୁଭ ସକାଳ", roman: "Shubha sakala" },
  },
  ml: {
    name: "Malayalam",
    label: "മലയാളം",
    names: { en: "Malayalam", hi: "मलयालम", bn: "মালায়ালাম" },
    city: "Kochi",
    code: "COK",
    place: "Ernakulam",
    rematch: "Kakkanad",
    script: "എറണാകുളം",
    replacement: "കാക്കനാട്",
    morning: { native: "സുപ്രഭാതം", roman: "Suprabhatam" },
  },
};

for (const code of languageOrder) {
  for (const appLanguage of Object.keys(appLanguageNames) as AppLanguage[]) {
    cities[code].names[appLanguage] ??=
      languageNames[code]?.[appLanguage] ?? cities[code].name;
  }
}

// Languages each home language is most likely to learn next, in demand order.
// The first three to five come from Census C-17 bilingualism; the original
// Kannada routes stay alongside them.
export const suggestions: Record<LanguageCode, LanguageCode[]> = {
  hi: ["ur", "mr", "bn", "kn"],
  bn: ["hi", "or", "ur", "kn"],
  mr: ["hi", "kn", "gu", "te"],
  te: ["hi", "ta", "kn", "mr", "or"],
  ta: ["te", "kn", "hi", "ml", "ur"],
  gu: ["hi", "mr", "ur", "ta"],
  ur: ["hi", "kn", "te", "mr", "ta"],
  kn: ["hi", "te", "ta", "mr"],
  or: ["hi", "te", "bn"],
  ml: ["hi", "ta", "kn", "mr"],
};

export function routeKey(home: LanguageCode, target: LanguageCode) {
  if (target === "kn" && (home === "bn" || home === "hi")) return home;
  return `${home}-${target}`;
}

export function parseRoute(
  value: string | null,
): { home: LanguageCode; target: LanguageCode } | null {
  if (!value) return null;
  if (value === "bn" || value === "hi")
    return { home: value, target: "kn" };
  const [home, target] = value.split("-") as [LanguageCode, LanguageCode];
  if (
    !languageOrder.includes(home) ||
    !suggestions[home]?.includes(target)
  )
    return null;
  return { home, target };
}
