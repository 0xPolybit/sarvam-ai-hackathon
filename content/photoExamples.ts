import { cities, type LanguageCode } from "./languages.ts";

export const photoExampleKinds = ["Menu", "Station sign", "Bus board"] as const;
export type PhotoExampleKind = (typeof photoExampleKinds)[number];

const wording: Record<LanguageCode, { menu: string; tea: string; coffee: string; water: string; platform: string; exit: string }> = {
  hi: { menu: "मेन्यू", tea: "चाय", coffee: "कॉफ़ी", water: "पानी", platform: "प्लेटफ़ॉर्म", exit: "बाहर जाने का रास्ता" },
  bn: { menu: "মেনু", tea: "চা", coffee: "কফি", water: "জল", platform: "প্ল্যাটফর্ম", exit: "বাইরে যাওয়ার পথ" },
  mr: { menu: "मेनू", tea: "चहा", coffee: "कॉफी", water: "पाणी", platform: "प्लॅटफॉर्म", exit: "बाहेर जाण्याचा मार्ग" },
  te: { menu: "మెనూ", tea: "టీ", coffee: "కాఫీ", water: "నీళ్లు", platform: "ప్లాట్‌ఫారం", exit: "బయటకు దారి" },
  ta: { menu: "மெனு", tea: "டீ", coffee: "காபி", water: "தண்ணீர்", platform: "நடைமேடை", exit: "வெளியே செல்லும் வழி" },
  gu: { menu: "મેનૂ", tea: "ચા", coffee: "કોફી", water: "પાણી", platform: "પ્લેટફોર્મ", exit: "બહાર જવાનો રસ્તો" },
  ur: { menu: "مینو", tea: "چائے", coffee: "کافی", water: "پانی", platform: "پلیٹ فارم", exit: "باہر جانے کا راستہ" },
  kn: { menu: "ಮೆನು", tea: "ಟೀ", coffee: "ಕಾಫಿ", water: "ನೀರು", platform: "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್", exit: "ಹೊರಹೋಗುವ ದಾರಿ" },
  or: { menu: "ମେନୁ", tea: "ଚା", coffee: "କଫି", water: "ପାଣି", platform: "ପ୍ଲାଟଫର୍ମ", exit: "ବାହାରକୁ ଯିବା ବାଟ" },
  ml: { menu: "മെനു", tea: "ചായ", coffee: "കാപ്പി", water: "വെള്ളം", platform: "പ്ലാറ്റ്‌ഫോം", exit: "പുറത്തേക്കുള്ള വഴി" },
};

export function photoExampleLines(target: LanguageCode, kind: PhotoExampleKind): string[] {
  const text = wording[target];
  if (kind === "Menu") return [text.menu, `${text.tea} ₹15`, `${text.coffee} ₹25`, `${text.water} ₹20`];
  if (kind === "Station sign") return [`${text.platform} 2`, text.exit];
  return ["12", cities[target].script];
}
