import type { LanguageCode } from "./languages.ts";

export function introduceFamily(language: LanguageCode, word: string, category: string) {
  const family = category === "My family";
  const parents = category === "Parents";
  const female = ["Older sister", "Younger sister", "Daughter"].includes(category);
  const elder = ["Older sister", "Older brother", "Mother’s brother"].includes(category);
  const respectful = parents || elder;
  const frame: Record<LanguageCode, string> = {
    hi: family ? "यह _ है।" : `${respectful ? "ये" : "यह"} ${female ? "मेरी" : respectful ? "मेरे" : "मेरा"} _ ${respectful ? "हैं" : "है"}।`,
    ur: family ? "یہ _ ہے۔" : `یہ ${female ? "میری" : respectful ? "میرے" : "میرا"} _ ${respectful ? "ہیں" : "ہے"}۔`,
    bn: family ? "এটা _।" : `${parents ? "এঁরা" : elder ? "ইনি" : "এ"} আমার _।`,
    kn: family ? "ಇದು _." : `${respectful ? "ಇವರು" : female ? "ಇವಳು" : "ಇವನು"} ನನ್ನ _.`,
    te: family ? "ఇది _." : `${parents ? "వీళ్ళు" : female ? "ఈమె" : elder ? "ఈయన" : "ఇతను"} నా _.`,
    ta: family ? "இது _." : `${parents ? "இவர்கள்" : "இவர்"} என் _.`,
    mr: family ? "हे _ आहे." : `${parents ? "हे माझे" : female ? "ही माझी" : "हा माझा"} _ ${parents ? "आहेत" : "आहे"}.`,
    gu: family ? "આ _ છે." : `આ ${parents ? "મારાં" : female ? "મારી" : "મારો"} _ છે.`,
    or: family ? "ଏହା _।" : `${parents ? "ଏମାନେ" : elder ? "ଏ ହେଉଛନ୍ତି" : "ଏ"} ମୋ _।`,
    ml: family ? "ഇത് _." : "ഇത് എന്റെ _.",
  };
  return frame[language].replace("_", word);
}
